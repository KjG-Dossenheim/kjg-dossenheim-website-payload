// React and Next.js
import React from 'react'
import Link from 'next/link'
import { notFound } from 'next/navigation'

// Third-party libraries
import { ArrowLeft, Calendar, User } from 'lucide-react'

// Payload CMS
import { unstable_cache } from 'next/cache'
import { getPayload } from 'payload'
import config from '@payload-config'
import type { BlogPost } from '@/payload-types'

// UI Components
import { Badge } from '@/components/ui/badge'
import { buttonVariants } from '@/components/ui/button'
import { cn } from '@/lib/utils'

// Custom Components
import { RichText } from '@/components/utils/RichText'
import { formatDateLocale } from '@/components/common/formatDateLocale'
import { normalizeCategories } from '@/app/(website)/blog/_utils'
import { getServerSideURL } from '@/utilities/core/getURL'
import { CACHE_TAGS } from '@/utilities/core/revalidate'

const getBlogPostBySlug = unstable_cache(
  async (slug: string) => {
    const payload = await getPayload({ config })
    const posts = await payload.find({
      collection: 'blogPosts',
      limit: 1,
      pagination: false,
      where: {
        and: [{ slug: { equals: slug } }, { _status: { equals: 'published' } }],
      },
      select: {
        publishedAt: true,
        author: true,
        content: true,
        title: true,
        slug: true,
        category: true,
        _status: true,
      },
    })

    return (posts.docs[0] as BlogPost | undefined) ?? null
  },
  ['blog-post'],
  { tags: [CACHE_TAGS.blog, CACHE_TAGS.media] },
)

// Create a React component for the blog post page
export default async function BlogPostPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  try {
    const post = await getBlogPostBySlug(slug)
    if (!post) return notFound()
    const categories = normalizeCategories(post.category)
    const publishedLabel = post.publishedAt
      ? formatDateLocale(post.publishedAt, 'd. MMMM yyyy')
      : null
    const authorName =
      post.author && typeof post.author !== 'string'
        ? `${post.author.firstName} ${post.author.lastName}`.trim()
        : ''

    return (
      <div className="container mx-auto px-4 py-10 lg:py-16">
        {/* Structured Data for SEO */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              '@context': 'https://schema.org',
              '@type': 'BlogPosting',
              headline: post.title,
              datePublished: post.publishedAt,
              dateModified: post.updatedAt,
              author:
                post.author && typeof post.author !== 'string'
                  ? {
                      '@type': 'Person',
                      name: `${post.author.firstName} ${post.author.lastName}`,
                    }
                  : undefined,
              articleBody: typeof post.content === 'string' ? post.content : undefined,
              mainEntityOfPage: {
                '@type': 'WebPage',
                '@id': `${getServerSideURL()}/blog/${post.slug}`,
              },
            }),
          }}
        />

        <div className="mx-auto max-w-3xl">
          <Link href="/blog" className={cn(buttonVariants({ variant: 'ghost' }), 'mb-6 gap-2')}>
            <ArrowLeft data-icon="inline-start" />
            Alle Beiträge
          </Link>

          <article>
            <header className="bg-primary text-primary-foreground relative overflow-hidden rounded-2xl px-6 py-10 sm:px-10 sm:py-12">
              <div aria-hidden="true" className="pointer-events-none absolute inset-0">
                <div className="bg-secondary/40 absolute -top-16 -left-16 size-48 rounded-full blur-3xl" />
                <div className="bg-bdkj-yellow/30 absolute -right-12 -bottom-16 size-52 rounded-full blur-3xl" />
                <div className="border-bdkj-yellow/50 absolute top-5 right-[14%] hidden size-14 rotate-12 rounded-2xl border-4 sm:block" />
              </div>

              <div className="relative flex flex-col gap-4">
                {categories.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {categories.map((category) => (
                      <Badge
                        key={category.id}
                        variant="outline"
                        className="border-primary-foreground/30 bg-primary-foreground/10 text-primary-foreground uppercase"
                      >
                        {category.title}
                      </Badge>
                    ))}
                  </div>
                )}

                <h1 className="text-3xl leading-tight font-extrabold tracking-tight text-balance sm:text-4xl lg:text-5xl">
                  {post.title}
                </h1>

                <div className="text-primary-foreground/85 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm">
                  {publishedLabel && (
                    <span className="flex items-center gap-1.5">
                      <Calendar className="size-4" />
                      {publishedLabel}
                    </span>
                  )}
                  {authorName && (
                    <span className="flex items-center gap-1.5">
                      <User className="size-4" />
                      {authorName}
                    </span>
                  )}
                </div>
              </div>
            </header>

            <div className="payload-richtext mt-8 wrap-break-word">
              <RichText data={post.content} />
            </div>
          </article>
        </div>
      </div>
    )
  } catch (error) {
    console.error('Error fetching blog post:', error)
    return notFound()
  }
}

export async function generateStaticParams() {
  const payload = await getPayload({ config })
  const { docs: blogPosts } = await payload.find({
    collection: 'blogPosts',
    pagination: false,
    where: {
      slug: {
        exists: true,
      },
      _status: {
        equals: 'published',
      },
    },
    select: {
      slug: true,
      _status: true,
    },
  })

  return blogPosts.map((post) => ({
    slug: post.slug,
  }))
}
