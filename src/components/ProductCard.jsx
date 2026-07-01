import { useState } from 'react'
import { Link } from 'react-router-dom'
import CommentSection from './CommentSection'
import StockistInfo from './StockistInfo'
import '../styles/product-card.css'

export default function ProductCard({ product }) {
  const [showComments, setShowComments] = useState(false)
  const [showStockists, setShowStockists] = useState(false)

  return (
    <div className="product-card">
      <div className="product-header">
        <img 
          src={product.craftsman?.avatar_url || '/default-avatar.png'} 
          alt={product.craftsman?.username}
          className="craftsman-avatar"
        />
        <div className="product-meta">
          <Link to={`/product/${product.id}`}>
            <h3>{product.title}</h3>
          </Link>
          <span className="craftsman-name">
            by {product.craftsman?.username}
          </span>
        </div>
      </div>

      <div className="product-images">
        {product.images?.map((img, index) => (
          <img key={index} src={img} alt={`${product.title} ${index + 1}`} />
        ))}
      </div>

      <div className="product-details">
        <p className="description">{product.description}</p>
        
        <div className="pricing">
          <div className="price">
            <span>Unit Price:</span>
            <strong>${product.price}</strong>
          </div>
          {product.is_bulk_available && (
            <div className="bulk-price">
              <span>Bulk Price (min {product.min_bulk_quantity}):</span>
              <strong>${product.bulk_price}/unit</strong>
            </div>
          )}
        </div>

        <div className="stock-status">
          {product.stock_quantity > 0 ? (
            <span className="in-stock">
              In Stock: {product.stock_quantity} units
            </span>
          ) : (
            <span className="out-of-stock">Out of Stock</span>
          )}
        </div>
      </div>

      <div className="product-actions">
        <button 
          className="btn btn-secondary"
          onClick={() => setShowStockists(!showStockists)}
        >
          {showStockists ? 'Hide Stockists' : 'Show Stockists'}
        </button>
        <button 
          className="btn btn-secondary"
          onClick={() => setShowComments(!showComments)}
        >
          {showComments ? 'Hide Comments' : 'Show Comments'}
        </button>
        {product.is_bulk_available && (
          <button className="btn btn-primary">
            Contact for Bulk Order
          </button>
        )}
      </div>

      {showStockists && <StockistInfo productId={product.id} />}
      {showComments && <CommentSection productId={product.id} />}
    </div>
  )
}