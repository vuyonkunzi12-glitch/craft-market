import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'
import '../styles/stockists.css'

export default function StockistInfo({ productId }) {
  const [stockists, setStockists] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchStockists()
  }, [productId])

  async function fetchStockists() {
    const { data } = await supabase
      .from('stockists')
      .select('*')
      .eq('product_id', productId)
      .order('created_at', { ascending: false })

    setStockists(data || [])
    setLoading(false)
  }

  if (loading) return <div>Loading stockists...</div>

  if (stockists.length === 0) {
    return (
      <div className="stockists-info">
        <p>No stockists currently listed for this product.</p>
        <p>Contact the craftsman directly for availability.</p>
      </div>
    )
  }

  return (
    <div className="stockists-info">
      <h4>Available At:</h4>
      {stockists.map(stockist => (
        <div key={stockist.id} className="stockist-card">
          <h5>{stockist.business_name}</h5>
          <p>📍 {stockist.location}</p>
          <p>📦 Stock: {stockist.stock_quantity} units</p>
          {stockist.website && (
            <a 
              href={stockist.website} 
              target="_blank" 
              rel="noopener noreferrer"
              className="btn btn-outline"
            >
              Visit Website
            </a>
          )}
          <a 
            href={`mailto:${stockist.contact_email}`}
            className="btn btn-primary"
          >
            Contact
          </a>
        </div>
      ))}
    </div>
  )
}