import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY

console.log('Supabase URL:', supabaseUrl)
console.log('Key starts with:', supabaseKey?.substring(0, 20))

export const supabase = createClient(supabaseUrl, supabaseKey)

// Quick connection test
supabase.from('products').select('count', { count: 'exact', head: true })
  .then(({ count, error }) => {
    if (error) console.error('Supabase connection error:', error)
    else console.log('Supabase connected, product count:', count)
  })