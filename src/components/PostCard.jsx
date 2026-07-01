import { useState } from 'react'
import CommentSection from './CommentSection'
import '../styles/post-card.css'

export default function PostCard({ post }) {
  const [showComments, setShowComments] = useState(false)

  return (
    <div className="post-card">
      <div className="post-header">
        <img 
          src={post.user?.avatar_url || '/default-avatar.png'} 
          alt={post.user?.username}
          className="post-avatar"
        />
        <div className="post-meta">
          <span className="post-author">{post.user?.username}</span>
          <span className="post-date">
            {new Date(post.created_at).toLocaleDateString()}
          </span>
        </div>
      </div>

      <div className="post-content">
        <p>{post.content}</p>
      </div>

      {post.images && post.images.length > 0 && (
        <div className="post-images">
          {post.images.map((img, index) => (
            <img key={index} src={img} alt={`Post image ${index + 1}`} />
          ))}
        </div>
      )}

      {post.product && (
        <div className="post-product-reference">
          <span>About: </span>
          <strong>{post.product.title}</strong>
        </div>
      )}

      <div className="post-actions">
        <button 
          className="btn btn-secondary"
          onClick={() => setShowComments(!showComments)}
        >
          {showComments ? 'Hide Comments' : 'Comments'}
        </button>
      </div>

      {showComments && <CommentSection productId={post.id} />}
    </div>
  )
}