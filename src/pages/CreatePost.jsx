import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import '../styles/create-post.css'

export default function CreatePost() {
  const navigate = useNavigate()
  const [content, setContent] = useState('')
  const [images, setImages] = useState([])
  const [uploading, setUploading] = useState(false)

  async function uploadImages(files) {
    const uploadedUrls = []
    
    for (let file of files) {
      const fileName = `${Date.now()}-${file.name}`
      const { data, error } = await supabase.storage
        .from('post-images')
        .upload(fileName, file)

      if (!error) {
        const { data: { publicUrl } } = supabase.storage
          .from('post-images')
          .getPublicUrl(fileName)
        uploadedUrls.push(publicUrl)
      }
    }
    
    return uploadedUrls
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setUploading(true)

    try {
      const { data: { user } } = await supabase.auth.getUser()
      let imageUrls = []

      if (images.length > 0) {
        imageUrls = await uploadImages(images)
      }

      const { error } = await supabase
        .from('posts')
        .insert({
          user_id: user.id,
          content,
          images: imageUrls
        })

      if (!error) {
        navigate('/')
      }
    } catch (error) {
      console.error('Error creating post:', error)
    } finally {
      setUploading(false)
    }
  }

  return (
    <div className="create-post-page">
      <h2>Create a Post</h2>
      
      <form onSubmit={handleSubmit} className="post-form">
        <div className="form-group">
          <label>Content</label>
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="Share your thoughts about a product or craft..."
            rows="6"
            required
          />
        </div>

        <div className="form-group">
          <label>Images (optional)</label>
          <input
            type="file"
            multiple
            accept="image/*"
            onChange={(e) => setImages(e.target.files)}
          />
        </div>

        <button 
          type="submit" 
          disabled={uploading || !content.trim()}
          className="btn-primary"
        >
          {uploading ? 'Posting...' : 'Create Post'}
        </button>
      </form>
    </div>
  )
}