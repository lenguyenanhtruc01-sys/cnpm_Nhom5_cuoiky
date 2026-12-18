
type ListingCardProps = {
  title: string
  price: string
  location: string
  image: string
  category?: string
  description?: string
}

export function ListingCard({
  title,
  price,
  location,
  image,
  category = 'Tin đăng',
  description,
}: ListingCardProps) {
  return (
    <article className="listing-card">
      {image ? (
        <img
          className="listing-card-image"
          src={image}
          alt={title}
        />
      ) : (
        <div className="listing-card-placeholder">
          <span>Chưa có hình ảnh</span>
        </div>
      )}

      <div className="listing-card-content">
        <span className="listing-card-category">
          {category}
        </span>

        <h3>{title}</h3>

        {description && (
          <p className="listing-card-description">
            {description}
          </p>
        )}

        <div className="listing-card-details">
          <strong className="listing-card-price">
            {price}
          </strong>

          <span className="listing-card-location">
            {location}
          </span>
        </div>
      </div>
    </article>
  )
}
