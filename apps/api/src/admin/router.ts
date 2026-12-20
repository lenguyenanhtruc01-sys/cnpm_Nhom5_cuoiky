import { Router } from 'express'
import { requireAdmin } from '../auth/middleware.ts'
import {
  pgListAllListingsForAdmin,
  pgListReports,
  pgModerateListing,
  pgResolveReport,
} from '../listings/pg-store.ts'
import {
  listAllListingsForAdmin,
  listReports,
  moderateListing,
  resolveReport,
} from '../listings/store.ts'

export const adminRouter = Router()

adminRouter.use(requireAdmin)

const useMemoryStore = () => process.env.NODE_ENV === 'test'

const STATUS_ALIASES: Record<string, 'approved' | 'rejected' | 'hidden'> = {
  approved: 'approved',
  da_duyet: 'approved',
  rejected: 'rejected',
  tu_choi: 'rejected',
  hidden: 'hidden',
  da_an: 'hidden',
}

adminRouter.get('/listings', async (req, res) => {
  const status =
    typeof req.query.status === 'string' && req.query.status.trim().length > 0
      ? req.query.status.trim()
      : undefined
  const items = useMemoryStore()
    ? listAllListingsForAdmin(status)
    : await pgListAllListingsForAdmin(status)
  return res.json({ items })
})

adminRouter.patch('/listings/:id/status', async (req, res) => {
  const body = (req.body ?? {}) as Record<string, unknown>
  const rawStatus =
    typeof body.status === 'string'
      ? body.status.trim()
      : typeof body.trangThai === 'string'
        ? body.trangThai.trim()
        : ''
  const nextStatus = STATUS_ALIASES[rawStatus]
  if (!nextStatus) {
    return res.status(400).json({
      message:
        'Trạng thái kiểm duyệt không hợp lệ (chấp nhận: approved/da_duyet, rejected/tu_choi, hidden/da_an).',
    })
  }

  const reason =
    typeof body.reason === 'string'
      ? body.reason.trim()
      : typeof body.lyDoTuChoi === 'string'
        ? body.lyDoTuChoi.trim()
        : undefined

  if (nextStatus === 'rejected' && (!reason || reason.length < 5)) {
    return res.status(400).json({
      message: 'Vui lòng nhập lý do từ chối (ít nhất 5 ký tự).',
    })
  }

  const updated = useMemoryStore()
    ? moderateListing(req.params.id, nextStatus, reason)
    : await pgModerateListing(req.params.id, nextStatus, reason)

  if (!updated) {
    return res.status(404).json({ message: 'Tin đăng không tồn tại.' })
  }

  return res.json({
    id: updated.id,
    status: updated.status,
    rejectionReason: updated.rejectionReason ?? null,
  })
})

adminRouter.get('/reports', async (_req, res) => {
  const items = useMemoryStore() ? listReports() : await pgListReports()
  return res.json({ items })
})

adminRouter.patch('/reports/:id', async (req, res) => {
  const body = (req.body ?? {}) as Record<string, unknown>
  const status = body.status
  if (status !== 'da_xu_ly' && status !== 'bo_qua') {
    return res
      .status(400)
      .json({ message: 'Trạng thái báo cáo phải là da_xu_ly hoặc bo_qua.' })
  }
  const note =
    typeof body.adminNote === 'string' ? body.adminNote.trim() : undefined
  const updated = useMemoryStore()
    ? resolveReport(req.params.id, status, note)
    : await pgResolveReport(req.params.id, status, note)

  if (!updated) {
    return res.status(404).json({ message: 'Không tìm thấy báo cáo.' })
  }
  return res.json(updated)
})
