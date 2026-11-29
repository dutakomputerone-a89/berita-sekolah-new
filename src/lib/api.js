import { supabase, isSupabaseConfigured } from './supabase'
import { createDemoState } from './demoData'
import { slugify } from '../utils/slugify'

const STORAGE_KEY = 'berita-sekolah-demo-v1'
export const BUCKET = 'news-images'

const POST_FIELDS =
  'id,title,slug,excerpt,content,thumbnail_url,category_id,author_id,status,is_featured,views_count,published_at,created_at,updated_at,categories(name,slug),profiles(full_name)'

/* ---------- demo storage ---------- */

function readDemo() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) {
      const fresh = createDemoState()
      localStorage.setItem(STORAGE_KEY, JSON.stringify(fresh))
      return fresh
    }
    return JSON.parse(raw)
  } catch {
    return createDemoState()
  }
}

function writeDemo(state) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
}

function decorate(post, state) {
  return {
    ...post,
    categories: state.categories.find((c) => c.id === post.category_id) || null,
    profiles: state.users?.find((u) => u.id === post.author_id) || null,
  }
}

/* ---------- public reads ---------- */

export async function getCategories() {
  if (isSupabaseConfigured) {
    const { data, error } = await supabase
      .from('categories')
      .select('id,name,slug')
      .order('name')
    if (error) throw error
    return data
  }
  return readDemo().categories.slice().sort((a, b) => a.name.localeCompare(b.name))
}

export async function getPosts(options = {}) {
  const { status, categorySlug, search, featured, limit, offset = 0 } = options

  if (isSupabaseConfigured) {
    let query = supabase.from('posts').select(POST_FIELDS, { count: 'exact' })
    if (status) query = query.eq('status', status)
    if (featured) query = query.eq('is_featured', true)
    if (categorySlug) {
      const { data: cat } = await supabase
        .from('categories')
        .select('id')
        .eq('slug', categorySlug)
        .maybeSingle()
      if (!cat) return { posts: [], count: 0 }
      query = query.eq('category_id', cat.id)
    }
    if (search?.trim()) {
      const term = search.trim().replace(/[%,()]/g, ' ')
      query = query.or(`title.ilike.%${term}%,excerpt.ilike.%${term}%,content.ilike.%${term}%`)
    }
    query = query.order('published_at', { ascending: false })
    if (limit) query = query.range(offset, offset + limit - 1)
    const { data, count, error } = await query
    if (error) throw error
    return { posts: data || [], count: count ?? data?.length ?? 0 }
  }

  const state = readDemo()
  let posts = state.posts.slice()
  if (status) posts = posts.filter((p) => p.status === status)
  if (featured) posts = posts.filter((p) => p.is_featured)
  if (categorySlug) {
    const cat = state.categories.find((c) => c.slug === categorySlug)
    posts = posts.filter((p) => p.category_id === cat?.id)
  }
  if (search?.trim()) {
    const term = search.trim().toLowerCase()
    posts = posts.filter((p) =>
      `${p.title} ${p.excerpt} ${p.content}`.toLowerCase().includes(term),
    )
  }
  posts.sort((a, b) =>
    (b.published_at || b.updated_at).localeCompare(a.published_at || a.updated_at),
  )
  const count = posts.length
  if (limit) posts = posts.slice(offset, offset + limit)
  return { posts: posts.map((p) => decorate(p, { ...state, users: demoUsers() })), count }
}

function demoUsers() {
  try {
    return JSON.parse(localStorage.getItem('berita-sekolah-demo-auth-users') || '[]')
  } catch {
    return []
  }
}

export async function getPostBySlug(slug) {
  if (isSupabaseConfigured) {
    const { data, error } = await supabase
      .from('posts')
      .select(POST_FIELDS)
      .eq('slug', slug)
      .maybeSingle()
    if (error) throw error
    return data
  }
  const state = readDemo()
  const post = state.posts.find((p) => p.slug === slug)
  return post ? decorate(post, { ...state, users: demoUsers() }) : null
}

export async function getPostById(id) {
  if (isSupabaseConfigured) {
    const { data, error } = await supabase
      .from('posts')
      .select(POST_FIELDS)
      .eq('id', id)
      .maybeSingle()
    if (error) throw error
    return data
  }
  const state = readDemo()
  const post = state.posts.find((p) => p.id === id)
  return post ? decorate(post, { ...state, users: demoUsers() }) : null
}

export async function incrementViews(postId) {
  if (isSupabaseConfigured) {
    const { error } = await supabase.rpc('increment_post_views', { p_post_id: postId })
    if (error) throw error
    return
  }
  const state = readDemo()
  const post = state.posts.find((p) => p.id === postId)
  if (post) {
    post.views_count = (post.views_count || 0) + 1
    writeDemo(state)
  }
}

/* ---------- authoring ---------- */

export async function createPost(payload, authorId) {
  const now = new Date().toISOString()
  const row = {
    title: payload.title,
    slug: payload.slug || slugify(payload.title),
    excerpt: payload.excerpt || '',
    content: payload.content || '',
    thumbnail_url: payload.thumbnail_url || null,
    category_id: payload.category_id || null,
    author_id: authorId,
    status: payload.status || 'draft',
    is_featured: Boolean(payload.is_featured && payload.status === 'published'),
    published_at: payload.status === 'published' ? now : null,
    created_at: now,
    updated_at: now,
  }
  if (isSupabaseConfigured) {
    const { data, error } = await supabase.from('posts').insert(row).select().single()
    if (error) throw error
    return data
  }
  const state = readDemo()
  const post = { id: crypto.randomUUID(), ...row, views_count: 0 }
  state.posts.unshift(post)
  writeDemo(state)
  return post
}

export async function updatePost(id, payload, role = 'writer') {
  const patch = { ...payload, updated_at: new Date().toISOString() }
  if (patch.title && !patch.slug) patch.slug = slugify(patch.title)
  if ('slug' in patch) patch.slug = slugify(patch.slug || patch.title || '')
  if ('status' in patch) {
    patch.published_at = patch.status === 'published' ? patch.published_at || new Date().toISOString() : null
    patch.is_featured = role === 'admin' ? Boolean(patch.is_featured && patch.status === 'published') : false
  }
  if (isSupabaseConfigured) {
    const { data, error } = await supabase
      .from('posts')
      .update(patch)
      .eq('id', id)
      .select()
      .single()
    if (error) throw error
    return data
  }
  const state = readDemo()
  const index = state.posts.findIndex((p) => p.id === id)
  if (index < 0) throw new Error('Berita tidak ditemukan.')
  state.posts[index] = { ...state.posts[index], ...patch }
  writeDemo(state)
  return state.posts[index]
}

export async function deletePost(id) {
  if (isSupabaseConfigured) {
    const { error } = await supabase.from('posts').delete().eq('id', id)
    if (error) throw error
    return
  }
  const state = readDemo()
  state.posts = state.posts.filter((p) => p.id !== id)
  writeDemo(state)
}

/* ---------- categories ---------- */

export async function createCategory(name) {
  const slug = slugify(name)
  if (!slug) throw new Error('Nama kategori wajib diisi.')
  if (isSupabaseConfigured) {
    const { data, error } = await supabase
      .from('categories')
      .insert({ name: name.trim(), slug })
      .select()
      .single()
    if (error) throw error
    return data
  }
  const state = readDemo()
  const category = {
    id: Math.max(0, ...state.categories.map((c) => c.id)) + 1,
    name: name.trim(),
    slug,
    created_at: new Date().toISOString(),
  }
  state.categories.push(category)
  writeDemo(state)
  return category
}

export async function updateCategory(id, name) {
  const slug = slugify(name)
  if (!slug) throw new Error('Nama kategori wajib diisi.')
  if (isSupabaseConfigured) {
    const { data, error } = await supabase
      .from('categories')
      .update({ name: name.trim(), slug })
      .eq('id', id)
      .select()
      .single()
    if (error) throw error
    return data
  }
  const state = readDemo()
  const category = state.categories.find((c) => c.id === id)
  if (!category) throw new Error('Kategori tidak ditemukan.')
  category.name = name.trim()
  category.slug = slug
  writeDemo(state)
  return category
}

export async function deleteCategory(id) {
  if (isSupabaseConfigured) {
    const { error } = await supabase.from('categories').delete().eq('id', id)
    if (error) throw error
    return
  }
  const state = readDemo()
  if (state.posts.some((p) => p.category_id === id)) {
    throw new Error('Kategori masih dipakai berita. Pindahkan beritanya terlebih dahulu.')
  }
  state.categories = state.categories.filter((c) => c.id !== id)
  writeDemo(state)
}

/* ---------- storage ---------- */

export async function uploadImage(file) {
  if (!file) throw new Error('Pilih berkas gambar terlebih dahulu.')
  if (!isSupabaseConfigured) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader()
      reader.onerror = () => reject(new Error('Gagal membaca gambar.'))
      reader.onload = () => resolve(reader.result)
      reader.readAsDataURL(file)
    })
  }
  const ext = (file.name.split('.').pop() || 'jpg').replace(/[^a-z0-9]/gi, '').toLowerCase()
  const path = `${Date.now()}-${crypto.randomUUID().slice(0, 8)}.${ext}`
  const { error } = await supabase.storage
    .from(BUCKET)
    .upload(path, file, { contentType: file.type, upsert: false })
  if (error) throw error
  const { data } = supabase.storage.from(BUCKET).getPublicUrl(path)
  return data.publicUrl
}

export { isSupabaseConfigured }
