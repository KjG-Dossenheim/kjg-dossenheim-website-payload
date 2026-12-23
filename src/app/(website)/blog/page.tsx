// React and Next.js
import React from 'react'

// Payload CMS
import { unstable_cache } from 'next/cache'
import { getPayload } from 'payload'
import config from '@payload-config'
import { CACHE_TAGS } from '@/utilities/core/revalidate'

// Icons
import { Calendar } from 'lucide-react'

// UI Components
import { Card, CardContent } from '@/components/ui/card'
import { formatDateLocale } from '@/components/common/formatDateLocale'

// Blog components
import { BlogList } from './_components/BlogList'
import { getPostExcerpt, normalizeCategories, type BlogListItem } from './_utils'

const getBlogPostsCached = unstable_cache(
  async (): Promise<BlogListItem[]> => {
    const payload = await getPayload({ config })
    const { docs } = await payload.find({
      collection: 'blogPosts',
      depth: 1,
      where: { _status: { equals: 'published' } },
      select: {
        id: true,
        title: true,
        slug: true,
        author: true,
        content: true,
        category: true,
        publishedAt: true,
      },
      sort: '-publishedAt',
      limit: 50,
    })

    return docs.map((post) => ({
      id: post.id,
      title: post.title,
      slug: post.slug,
      publishedAt: post.publishedAt ?? null,
      dateLabel: post.publishedAt ? formatDateLocale(post.publishedAt, 'd. MMMM yyyy') : null,
      authorName:
        typeof post.author === 'string'
          ? 'Redaktion'
          : `${post.author.firstName} ${post.author.lastName}`.trim() || 'Redaktion',
      categories: normalizeCategories(post.category),
      excerpt: getPostExcerpt(post.content),
    }))
  },
  ['blog-posts'],
  { tags: [CACHE_TAGS.blog, CACHE_TAGS.media] },
)

// Fetch blog posts from Payload CMS
async function getBlogPosts(): Promise<BlogListItem[]> {
  try {
    return await getBlogPostsCached()
  } catch (error) {
    console.error('Error fetching blog posts:', error)
    return []
  }
}

export default async function BlogPage() {
  const posts = await getBlogPosts()

  return (
    <>
      <section className="bg-primary text-primary-foreground relative overflow-hidden">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0">
          <div className="bg-secondary/40 absolute -top-24 -left-24 size-64 rounded-full blur-3xl" />
          <div className="bg-bdkj-yellow/30 absolute -right-16 -bottom-24 size-72 rounded-full blur-3xl" />
          <div className="border-bdkj-yellow/50 absolute top-[20%] right-[12%] hidden size-20 rotate-12 rounded-3xl border-4 md:block" />
          <div className="border-secondary/50 absolute bottom-[20%] left-[10%] hidden size-14 -rotate-12 rounded-full border-4 md:block" />
        </div>

        <div className="relative container mx-auto px-4 py-16 text-center lg:py-24">
          <h1 className="mx-auto max-w-3xl text-4xl leading-tight font-extrabold tracking-tight text-balance sm:text-5xl lg:text-6xl">
            Unser Blog
          </h1>
          <p className="text-primary-foreground/90 mx-auto mt-5 max-w-2xl text-lg text-pretty sm:text-xl">
            Berichte, Neuigkeiten und Geschichten aus der KjG Dossenheim
          </p>
        </div>
      </section>

      <main className="bg-muted/30 py-16 lg:py-24">
        <div className="container mx-auto px-4">
          {posts.length === 0 ? (
            <Card className="border-muted-foreground/25 mx-auto max-w-xl border-2 border-dashed bg-transparent shadow-none ring-0">
              <CardContent className="flex flex-col items-center gap-3 py-10 text-center">
                <Calendar className="text-muted-foreground size-8" />
                <h2 className="text-lg font-semibold">Noch keine Blog-Einträge</h2>
                <p className="text-muted-foreground">
                  Es wurden noch keine Blog-Einträge veröffentlicht. Schauen Sie bald wieder vorbei!
                </p>
              </CardContent>
            </Card>
          ) : (
            <BlogList posts={posts} />
          )}
        </div>
      </main>
    </>
  )
}
