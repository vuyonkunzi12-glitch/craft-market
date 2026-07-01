import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import CommentSection from '../components/CommentSection'
import StockistInfo from '../components/StockistInfo'
import '../styles/product-detail.css'

export default function ProductDetail() {
  const { id } = useParams()
  const [product, setProduct] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [selectedImage, setSelectedImage] = useState(0)
  const [showBulkForm, setShowBulkForm] = useState(false)
  const [bulkForm, setBulkForm] = useState({
    quantity: '',
    businessName: '',
    email: '',
    message: ''
  })

  useEffect(() => {
    fetchProduct()
  }, [id])

  async function fetchProduct() {
    try {
      setLoading(true)
      const { data, error } = await supabase
        .from('products')
        .select(`
          *,
          craftsman:profiles!products_craftsman_id_fkey(
            username, 
            full_name, 
            avatar_url, 
            business_name
          ),
          stockists(*)
        `)
        .eq('id', id)
        .single()

      if (error) throw error
      setProduct(data)
    } catch (error) {
      console.error('Error fetching product:', error)
      setError('Product not found')
    } finally {
      setLoading(false)
    }
  }

  function handleBulkFormChange(e) {
    setBulkForm({
      ...bulkForm,
      [e.target.name]: e.target.value
    })
  }

  async function handleBulkOrderSubmit(e) {
    e.preventDefault()
    
    try {
      // Store bulk order request in Supabase
      const { error } = await supabase
        .from('bulk_orders')
        .insert({
          product_id: product.id,
          craftsman_id: product.craftsman_id,
          quantity: parseInt(bulkForm.quantity),
          business_name: bulkForm.businessName,
          email: bulkForm.email,
          message: bulkForm.message,
          status: 'pending'
        })

      if (error) throw error

      alert('Bulk order request submitted successfully! The craftsman will contact you.')
      setShowBulkForm(false)
      setBulkForm({ quantity: '', businessName: '', email: '', message: '' })
    } catch (error) {
      console.error('Error submitting bulk order:', error)
      alert('Failed to submit order. Please try again.')
    }
  }

  if (loading) {
    return (
      <div className="product-detail-loading">
        <div className="loading-spinner"></div>
        <p>Loading product...</p>
      </div>
    )
  }

  if (error || !product) {
    return (
      <div className="product-detail-error">
        <h2>Product Not Found</h2>
        <p>{error || "This product doesn't exist or has been removed."}</p>
        <Link to="/" className="btn btn-primary">Back to Home</Link>
      </div>
    )
  }

  return (
    <div className="product-detail-page">
      <div className="product-detail-breadcrumb">
        <Link to="/">← Back to Products</Link>
      </div>

      <div className="product-detail-main">
        {/* Image Gallery */}
        <div className="product-detail-gallery">
          <div className="main-image">
            {product.images && product.images.length > 0 ? (
              <img 
                src={product.images[selectedImage]} 
                alt={product.title}
              />
            ) : (
              <div className="no-image">No Image Available</div>
            )}
          </div>
          
          {product.images && product.images.length > 1 && (
            <div className="thumbnail-grid">
              {product.images.map((image, index) => (
                <img
                  key={index}
                  src={image}
                  alt={`${product.title} ${index + 1}`}
                  className={`thumbnail ${selectedImage === index ? 'active' : ''}`}
                  onClick={() => setSelectedImage(index)}
                />
              ))}
            </div>
          )}
        </div>

        {/* Product Info */}
        <div className="product-detail-info">
          <div className="product-detail-header">
            <h1>{product.title}</h1>
            <div className="craftsman-info">
              <img 
                src={product.craftsman?.avatar_url || '/default-avatar.png'} 
                alt={product.craftsman?.username}
                className="craftsman-avatar-large"
              />
              <div>
                <h3>{product.craftsman?.full_name || product.craftsman?.username}</h3>
                {product.craftsman?.business_name && (
                  <p className="business-name">{product.craftsman.business_name}</p>
                )}
              </div>
            </div>
          </div>

          <div className="product-description-full">
            <h3>Description</h3>
            <p>{product.description}</p>
          </div>

          <div className="product-category">
            <span className="category-label">Category:</span>
            <span className="category-value">{product.category || 'Uncategorized'}</span>
          </div>

          {/* Pricing Section */}
          <div className="pricing-section">
            <div className="unit-price">
              <span className="price-label">Unit Price</span>
              <span className="price-value">${product.price}</span>
              {product.stock_quantity > 0 ? (
                <span className="stock-badge in-stock">
                  {product.stock_quantity} in stock
                </span>
              ) : (
                <span className="stock-badge out-of-stock">Out of Stock</span>
              )}
            </div>

            {product.is_bulk_available && (
              <div className="bulk-price-section">
                <div className="bulk-price-info">
                  <span className="price-label">Bulk Price</span>
                  <span className="price-value">${product.bulk_price}/unit</span>
                  <span className="min-order">
                    Min order: {product.min_bulk_quantity} units
                  </span>
                </div>
                <button 
                  className="btn btn-primary btn-large"
                  onClick={() => setShowBulkForm(!showBulkForm)}
                >
                  {showBulkForm ? 'Cancel' : 'Request Bulk Order'}
                </button>
              </div>
            )}
          </div>

          {/* Bulk Order Form */}
          {showBulkForm && (
            <div className="bulk-order-form">
              <h3>Bulk Order Request</h3>
              <form onSubmit={handleBulkOrderSubmit}>
                <div className="form-group">
                  <label htmlFor="quantity">Quantity Needed</label>
                  <input
                    type="number"
                    id="quantity"
                    name="quantity"
                    min={product.min_bulk_quantity}
                    value={bulkForm.quantity}
                    onChange={handleBulkFormChange}
                    required
                    placeholder={`Minimum ${product.min_bulk_quantity} units`}
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="businessName">Business Name</label>
                  <input
                    type="text"
                    id="businessName"
                    name="businessName"
                    value={bulkForm.businessName}
                    onChange={handleBulkFormChange}
                    required
                    placeholder="Your business name"
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="email">Business Email</label>
                  <input
                    type="email"
                    id="email"
                    name="email"
                    value={bulkForm.email}
                    onChange={handleBulkFormChange}
                    required
                    placeholder="your@business.com"
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="message">Additional Message</label>
                  <textarea
                    id="message"
                    name="message"
                    value={bulkForm.message}
                    onChange={handleBulkFormChange}
                    rows="4"
                    placeholder="Any specific requirements or questions..."
                  />
                </div>

                <button type="submit" className="btn btn-primary btn-large">
                  Submit Bulk Order Request
                </button>
              </form>
            </div>
          )}

          {/* Product Meta */}
          <div className="product-meta-info">
            <div className="meta-item">
              <span className="meta-label">Listed</span>
              <span className="meta-value">
                {new Date(product.created_at).toLocaleDateString('en-US', {
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric'
                })}
              </span>
            </div>
            <div className="meta-item">
              <span className="meta-label">Last Updated</span>
              <span className="meta-value">
                {new Date(product.updated_at).toLocaleDateString('en-US', {
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric'
                })}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Stockists Section */}
      {product.stockists && product.stockists.length > 0 && (
        <div className="product-detail-section">
          <h2>Where to Buy</h2>
          <StockistInfo productId={product.id} />
        </div>
      )}

      {/* Comments Section */}
      <div className="product-detail-section">
        <h2>Discussion</h2>
        <CommentSection productId={product.id} />
      </div>
    </div>
  )
}