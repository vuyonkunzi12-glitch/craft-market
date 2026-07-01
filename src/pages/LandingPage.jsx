import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'
import ProductCard from '../components/ProductCard'
import PostCard from '../components/PostCard'
import CreatePostButton from '../components/CreatePostButton'
import '../styles/landing.css'

export default function LandingPage() {
  const [products, setProducts] = useState([])
  const [posts, setPosts] = useState([])
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState('all') // 'all', 'products', 'posts'

  useEffect(() => {
    fetchFeed()
  }, [])

  async function fetchFeed() {
    try {
      // Fetch products
      const { data: productsData } = await supabase
        .from('products')
        .select(`
          *,
          craftsman:profiles!products_craftsman_id_fkey(username, avatar_url)
        `)
        .order('created_at', { ascending: false })

      // Fetch posts
      const { data: postsData } = await supabase
        .from('posts')
        .select(`
          *,
          user:profiles!posts_user_id_fkey(username, avatar_url),
          product:products(*)
        `)
        .order('created_at', { ascending: false })

      setProducts(productsData || [])
      setPosts(postsData || [])
    } catch (error) {
      console.error('Error fetching feed:', error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) return <div className="loading">Loading...</div>

  return (
    <div className="landing-page">
      <div className="feed-header">
        <h1>Discover Creative Works</h1>
        <div className="feed-tabs">
          <button 
            className={`tab ${activeTab === 'all' ? 'active' : ''}`}
            onClick={() => setActiveTab('all')}
          >
            All
          </button>
          <button 
            className={`tab ${activeTab === 'products' ? 'active' : ''}`}
            onClick={() => setActiveTab('products')}
          >
            Products
          </button>
          <button 
            className={`tab ${activeTab === 'posts' ? 'active' : ''}`}
            onClick={() => setActiveTab('posts')}
          >
            Posts
          </button>
        </div>
        <CreatePostButton />
      </div>

      <div className="feed-grid">
        {(activeTab === 'all' || activeTab === 'products') && 
          products.map(product => (
            <ProductCard key={product.id} product={product} />
          ))
        }
        
        {(activeTab === 'all' || activeTab === 'posts') && 
          posts.map(post => (
            <PostCard key={post.id} post={post} />
          ))
        }
      </div>
    </div>
  )
}