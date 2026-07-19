export const dynamic = 'force-dynamic'
import { NextRequest, NextResponse } from 'next/server'
import connectDB from '@/lib/mongodb'
import Blog from '@/models/Blog'
import { getCurrentUser } from '@/lib/jwt'
import { slugify, generateReadTime } from '@/lib/utils'
import { apiError } from '@/lib/api'

// GET: List published blogs (public) or all blogs (admin)
export async function GET(request: NextRequest) {
  try {
    await connectDB()
    const { searchParams } = new URL(request.url)
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '9')
    const category = searchParams.get('category') || ''
    const slug = searchParams.get('slug') || ''
    const admin = searchParams.get('admin') || ''

    // Single post by slug
    if (slug) {
      const post = await Blog.findOne({ slug, status: 'published' })
        .populate('author', 'firstName lastName avatar')
        .lean()
      if (!post) return apiError('Post not found', 404)

      // Increment views
      await Blog.findByIdAndUpdate((post as { _id: unknown })._id, { $inc: { views: 1 } })
      return NextResponse.json({ success: true, post })
    }

    const user = admin ? await getCurrentUser() : null
    const query: Record<string, unknown> = user?.role === 'admin' && admin
      ? {}
      : { status: 'published' }

    if (category) query.category = category

    const [posts, total] = await Promise.all([
      Blog.find(query)
        .sort({ publishedAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .select('-content')
        .populate('author', 'firstName lastName avatar')
        .lean(),
      Blog.countDocuments(query),
    ])

    return NextResponse.json({ success: true, posts, total, pages: Math.ceil(total / limit) })
  } catch (error) {
    return apiError('Internal server error', 500)
  }
}

// POST: Create blog post (admin)
export async function POST(request: NextRequest) {
  try {
    const user = await getCurrentUser()
    if (!user || user.role !== 'admin') return apiError('Forbidden', 403)

    await connectDB()
    const body = await request.json()
    const { title, content, excerpt, coverImage, category, tags, status, seo } = body

    if (!title || !content || !excerpt) {
      return apiError('Title, content, and excerpt are required')
    }

    // Generate unique slug
    let slug = slugify(title)
    const existingSlug = await Blog.findOne({ slug })
    if (existingSlug) {
      slug = `${slug}-${Date.now().toString(36)}`
    }

    const post = await Blog.create({
      title, slug, content, excerpt, coverImage,
      category: category || 'trading',
      tags: tags || [],
      status: status || 'draft',
      author: user.userId,
      publishedAt: status === 'published' ? new Date() : undefined,
      seo: seo || {},
      readTime: generateReadTime(content),
    })

    return NextResponse.json({ success: true, post }, { status: 201 })
  } catch (error) {
    return apiError('Failed to create blog post', 500)
  }
}

// PATCH: Update blog post (admin)
export async function PATCH(request: NextRequest) {
  try {
    const user = await getCurrentUser()
    if (!user || user.role !== 'admin') return apiError('Forbidden', 403)

    await connectDB()
    const { id, ...updates } = await request.json()
    if (!id) return apiError('Post ID required')

    if (updates.status === 'published' && !updates.publishedAt) {
      updates.publishedAt = new Date()
    }

    if (updates.content) {
      updates.readTime = generateReadTime(updates.content)
    }

    const post = await Blog.findByIdAndUpdate(id, updates, { new: true })
    if (!post) return apiError('Post not found', 404)

    return NextResponse.json({ success: true, post })
  } catch (error) {
    return apiError('Failed to update blog post', 500)
  }
}

// DELETE: Delete blog post (admin)
export async function DELETE(request: NextRequest) {
  try {
    const user = await getCurrentUser()
    if (!user || user.role !== 'admin') return apiError('Forbidden', 403)

    const { searchParams } = new URL(request.url)
    const id = searchParams.get('id')
    if (!id) return apiError('Post ID required')

    await connectDB()
    await Blog.findByIdAndDelete(id)
    return NextResponse.json({ success: true })
  } catch (error) {
    return apiError('Failed to delete blog post', 500)
  }
}
