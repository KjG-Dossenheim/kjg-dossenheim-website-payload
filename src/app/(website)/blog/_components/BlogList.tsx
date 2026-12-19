'use client'

import React from 'react'

import { buttonVariants } from '@/components/ui/button'
import { cn } from '@/lib/utils'

import type { BlogListItem } from '../_utils'
import { BlogCard } from './BlogCard'
import { FeaturedBlogPost } from './FeaturedBlogPost'

interface BlogListProps {
  posts: BlogListItem[]
}

export function BlogList({ posts }: BlogListProps) {
  const [selectedCategory, setSelectedCategory] = React.useState<string>('all')

  const categories = React.useMemo(() => {
    const uniqueCategories = new Map<string, string>()
    posts.forEach((post) => {
      post.categories.forEach((category) => {
        if (!uniqueCategories.has(category.id)) {
          uniqueCategories.set(category.id, category.title)
        }
      })
    })
    return Array.from(uniqueCategories.entries()).map(([id, title]) => ({ id, title }))
  }, [posts])

  const filteredPosts = React.useMemo(
    () =>
      selectedCategory === 'all'
        ? posts
        : posts.filter((post) =>
            post.categories.some((category) => category.id === selectedCategory),
          ),
    [posts, selectedCategory],
  )

  const featuredPost = filteredPosts[0]
  const remainingPosts = filteredPosts.slice(1)

  return (
    <section>
      <div className="mb-8 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h2 className="text-2xl font-extrabold tracking-tight sm:text-3xl">Alle Beiträge</h2>
          <p className="text-muted-foreground mt-1 text-sm">
            {filteredPosts.length} {filteredPosts.length === 1 ? 'Beitrag' : 'Beiträge'}
          </p>
        </div>

        {categories.length > 0 && (
          <div className="flex flex-wrap gap-2" role="group" aria-label="Nach Kategorie filtern">
            <button
              type="button"
              aria-pressed={selectedCategory === 'all'}
              onClick={() => setSelectedCategory('all')}
              className={cn(
                buttonVariants({
                  variant: selectedCategory === 'all' ? 'default' : 'outline',
                  size: 'sm',
                }),
              )}
            >
              Alle
            </button>
            {categories.map((category) => (
              <button
                key={category.id}
                type="button"
                aria-pressed={selectedCategory === category.id}
                onClick={() => setSelectedCategory(category.id)}
                className={cn(
                  buttonVariants({
                    variant: selectedCategory === category.id ? 'default' : 'outline',
                    size: 'sm',
                  }),
                )}
              >
                {category.title}
              </button>
            ))}
          </div>
        )}
      </div>

      {featuredPost ? (
        <>
          <FeaturedBlogPost post={featuredPost} />

          {remainingPosts.length > 0 && (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {remainingPosts.map((post) => (
                <BlogCard key={post.id} post={post} />
              ))}
            </div>
          )}
        </>
      ) : (
        <p className="text-muted-foreground text-center">
          Keine Beiträge in dieser Kategorie gefunden.
        </p>
      )}
    </section>
  )
}
