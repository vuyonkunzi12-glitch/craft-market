import { Link } from 'react-router-dom'
import '../styles/create-post-button.css'

export default function CreatePostButton() {
  return (
    <Link to="/create-post" className="create-post-button">
      + Create Post
    </Link>
  )
}