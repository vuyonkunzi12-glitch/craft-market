import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'
import '../styles/comments.css'

export default function CommentSection({ productId }) {
  const [comments, setComments] = useState([])
  const [newComment, setNewComment] = useState('')
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    fetchComments()
  }, [productId])

  async function fetchComments() {
    const { data } = await supabase
      .from('comments')
      .select(`
        *,
        user:profiles!comments_user_id_fkey(username, avatar_url)
      `)
      .eq('post_id', productId)
      .order('created_at', { ascending: true })
    
    setComments(data || [])
  }

  async function handleSubmit(e) {
    e.preventDefault()
    if (!newComment.trim()) return

    setLoading(true)
    try {
      const { data: { user } } = await supabase.auth.getUser()
      
      const { error } = await supabase
        .from('comments')
        .insert({
          post_id: productId,
          user_id: user.id,
          content: newComment
        })

      if (!error) {
        setNewComment('')
        fetchComments()
      }
    } catch (error) {
      console.error('Error posting comment:', error)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="comments-section">
      <h4>Comments ({comments.length})</h4>
      
      <form onSubmit={handleSubmit} className="comment-form">
        <textarea
          value={newComment}
          onChange={(e) => setNewComment(e.target.value)}
          placeholder="Add a comment..."
          rows="3"
        />
        <button type="submit" disabled={loading || !newComment.trim()}>
          {loading ? 'Posting...' : 'Post Comment'}
        </button>
      </form>

      <div className="comments-list">
        {comments.map(comment => (
          <div key={comment.id} className="comment">
            <div className="comment-header">
              <img 
                src={comment.user?.avatar_url || '/default-avatar.png'} 
                alt={comment.user?.username}
                className="comment-avatar"
              />
              <div className="comment-meta">
                <span className="comment-author">{comment.user?.username}</span>
                <span className="comment-date">
                  {new Date(comment.created_at).toLocaleDateString()}
                </span>
              </div>
            </div>
            <p className="comment-content">{comment.content}</p>
          </div>
        ))}
      </div>
    </div>
  )
}