import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'
import '../styles/craftsman-dashboard.css'

export default function CraftsmanDashboard() {
  const [user, setUser] = useState(null)
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [showAddProduct, setShowAddProduct] = useState(false)
  const [newProduct, setNewProduct] = useState({
    title: '',
    description: '',
    price: '',
    bulk_price: '',
    min_bulk_quantity: 10,
    category: '',
    stock_quantity: 0,
    is_bulk_available: false
  })

  useEffect(() => {
    checkUser()
    fetchMyProducts()
  }, [])

  async function checkUser() {
  const { data: { user } } = await supabase.auth.getUser()
  setUser(user)
  
  if (user) {
    const { data: profile } = await supabase
      .from('profiles')
      .select('is_craftsman, business_name')
      .eq('id', user.id)
      .single()
    
    if (profile?.is_craftsman) {
      // User is already a craftsman, fetch products
      fetchMyProducts(user.id)
    } else {
      setLoading(false)
    }
  } else {
    setLoading(false)
  }
}

// Add a function to upgrade to craftsman
async function becomeCraftsman() {
  try {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    const { error } = await supabase
      .from('profiles')
      .update({ is_craftsman: true, business_name: 'My Studio' }) // or prompt for business name
      .eq('id', user.id)

    if (error) throw error
    alert('You are now a craftsman!')
    checkUser()
  } catch (err) {
    alert('Error upgrading: ' + err.message)
  }
}

  async function fetchMyProducts() {
    const { data: { user } } = await supabase.auth.getUser()
    
    if (user) {
      const { data } = await supabase
        .from('products')
        .select('*')
        .eq('craftsman_id', user.id)
        .order('created_at', { ascending: false })
      
      setProducts(data || [])
    }
    setLoading(false)
  }

  function handleInputChange(e) {
    const value = e.target.type === 'checkbox' ? e.target.checked : e.target.value
    setNewProduct({
      ...newProduct,
      [e.target.name]: value
    })
  }

  async function handleAddProduct(e) {
    e.preventDefault()
    
    try {
      const { data: { user } } = await supabase.auth.getUser()
      console.log('Attempting insert with user ID:', user.id)  // Add this
      
      const { error } = await supabase
        .from('products')
        .insert({
          craftsman_id: user.id,
          title: newProduct.title,
          description: newProduct.description,
          price: parseFloat(newProduct.price),
          bulk_price: newProduct.bulk_price ? parseFloat(newProduct.bulk_price) : null,
          min_bulk_quantity: parseInt(newProduct.min_bulk_quantity),
          category: newProduct.category,
          stock_quantity: parseInt(newProduct.stock_quantity),
          is_bulk_available: newProduct.is_bulk_available
        })

      if (error) {
        console.log('Insert error details:', error)  // Add this
        throw error
      }

      alert('Product added successfully!')
      setShowAddProduct(false)
      setNewProduct({
        title: '',
        description: '',
        price: '',
        bulk_price: '',
        min_bulk_quantity: 10,
        category: '',
        stock_quantity: 0,
        is_bulk_available: false
      })
      fetchMyProducts()
    } catch (error) {
      console.error('Error adding product:', error)
      alert('Failed to add product')
    }
  }

  async function handleDeleteProduct(productId) {
    if (!confirm('Are you sure you want to delete this product?')) return

    try {
      const { error } = await supabase
        .from('products')
        .delete()
        .eq('id', productId)

      if (error) throw error

      fetchMyProducts()
    } catch (error) {
      console.error('Error deleting product:', error)
      alert('Failed to delete product')
    }
  }

  if (!user) {
    return (
      <div className="dashboard-login-prompt">
        <h2>Craftsman Dashboard</h2>
        <p>Please sign in to access your dashboard.</p>
      </div>
    )
  }

  if (loading) {
    return <div className="loading">Loading dashboard...</div>
  }

  return (
    <div className="craftsman-dashboard">
      <div className="dashboard-header">
        <h1>My Dashboard</h1>
        <button 
          className="btn btn-primary"
          onClick={() => setShowAddProduct(!showAddProduct)}
        >
          {showAddProduct ? 'Cancel' : '+ Add New Product'}
        </button>
      </div>

      {/* Add Product Form */}
      {showAddProduct && (
        <div className="add-product-form">
          <h2>Add New Product</h2>
          <form onSubmit={handleAddProduct}>
            <div className="form-group">
              <label htmlFor="title">Product Title *</label>
              <input
                type="text"
                id="title"
                name="title"
                value={newProduct.title}
                onChange={handleInputChange}
                required
                placeholder="Enter product title"
              />
            </div>

            <div className="form-group">
              <label htmlFor="description">Description *</label>
              <textarea
                id="description"
                name="description"
                value={newProduct.description}
                onChange={handleInputChange}
                required
                rows="4"
                placeholder="Describe your product"
              />
            </div>

            <div className="form-row">
              <div className="form-group">
                <label htmlFor="price">Unit Price (R) *</label>
                <input
                  type="number"
                  id="price"
                  name="price"
                  value={newProduct.price}
                  onChange={handleInputChange}
                  required
                  step="0.01"
                  min="0"
                  placeholder="0.00"
                />
              </div>

              <div className="form-group">
                <label htmlFor="stock_quantity">Stock Quantity</label>
                <input
                  type="number"
                  id="stock_quantity"
                  name="stock_quantity"
                  value={newProduct.stock_quantity}
                  onChange={handleInputChange}
                  min="0"
                />
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="category">Category</label>
              <input
                type="text"
                id="category"
                name="category"
                value={newProduct.category}
                onChange={handleInputChange}
                placeholder="e.g., Ceramics, Woodwork, Textiles"
              />
            </div>

            <div className="form-group">
              <label className="checkbox-label">
                <input
                  type="checkbox"
                  name="is_bulk_available"
                  checked={newProduct.is_bulk_available}
                  onChange={handleInputChange}
                />
                Available for bulk orders
              </label>
            </div>

            {newProduct.is_bulk_available && (
              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="bulk_price">Bulk Price per Unit (R)</label>
                  <input
                    type="number"
                    id="bulk_price"
                    name="bulk_price"
                    value={newProduct.bulk_price}
                    onChange={handleInputChange}
                    step="0.01"
                    min="0"
                    placeholder="0.00"
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="min_bulk_quantity">Minimum Bulk Quantity</label>
                  <input
                    type="number"
                    id="min_bulk_quantity"
                    name="min_bulk_quantity"
                    value={newProduct.min_bulk_quantity}
                    onChange={handleInputChange}
                    min="1"
                  />
                </div>
              </div>
            )}

            <button type="submit" className="btn btn-primary btn-large">
              Add Product
            </button>
          </form>
        </div>
      )}

      {/* Products List */}
      <div className="my-products">
        <h2>My Products ({products.length})</h2>
        
        {products.length === 0 ? (
          <div className="no-products">
            <p>You haven't added any products yet.</p>
            <button 
              className="btn btn-primary"
              onClick={() => setShowAddProduct(true)}
            >
              Add Your First Product
            </button>
          </div>
        ) : (
          <div className="products-grid">
            {products.map(product => (
              <div key={product.id} className="product-card">
                <div className="product-card-content">
                  <h3>{product.title}</h3>
                  <p className="product-description-preview">
                    {product.description?.substring(0, 100)}...
                  </p>
                  
                  <div className="product-stats">
                    <div className="stat">
                      <span className="stat-label">Price</span>
                      <span className="stat-value">${product.price}</span>
                    </div>
                    <div className="stat">
                      <span className="stat-label">Stock</span>
                      <span className={`stat-value ${product.stock_quantity > 0 ? 'in-stock' : 'out-of-stock'}`}>
                        {product.stock_quantity}
                      </span>
                    </div>
                    <div className="stat">
                      <span className="stat-label">Bulk</span>
                      <span className="stat-value">
                        {product.is_bulk_available ? 'Yes' : 'No'}
                      </span>
                    </div>
                  </div>

                  <div className="product-dates">
                    <span>Created: {new Date(product.created_at).toLocaleDateString()}</span>
                    <span>Updated: {new Date(product.updated_at).toLocaleDateString()}</span>
                  </div>
                </div>

                <div className="product-card-actions">
                  <button 
                    className="btn btn-secondary"
                    onClick={() => {/* Edit functionality */}}
                  >
                    Edit
                  </button>
                  <button 
                    className="btn btn-danger"
                    onClick={() => handleDeleteProduct(product.id)}
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}