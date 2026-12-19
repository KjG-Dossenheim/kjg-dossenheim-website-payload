import React from 'react'
import Link from 'next/link'
import { ArrowRight, Calendar, Newspaper, User } from 'lucide-react'

import { Badge } from '@/components/ui/badge'
import { buttonVariants } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { cn } from '@/lib/utils'

import type { BlogListItem } from '../_utils'

interface FeaturedBlogPostProps {
  post: BlogListItem
}

export function FeaturedBlogPost({ post }: FeaturedBlogPostProps) {
  return (
    <Card className="mb-8 gap-0 overflow-hidden py-0 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl md:grid md:grid-cols-2">
      <div className="from-primary/25 via-secondary/15 to-bdkj-yellow/30 relative min-h-60 overflow-hidden bg-linear-to-br md:min-h-full">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0">
          <div className="bg-secondary/30 absolute -top-12 -left-12 size-40 rounded-full blur-2xl" />
          <div className="bg-bdkj-yellow/35 absolute -right-12 -bottom-12 size-44 rounded-full blur-2xl" />
          <div className="border-primary/20 absolute top-6 right-6 size-14 rotate-12 rounded-2xl border-2" />
        </div>
        <div className="relative flex h-full min-h-60 items-center justify-center">
          <Newspaper className="text-primary/60 size-16 -rotate-6" aria-hidden="true" />
        </div>
      </div>

      <div className="flex flex-col gap-4 p-6 sm:p-8">
        {post.categories.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {post.categories.map((category) => (
              <Badge
                key={category.id}
                variant="outline"
                className="border-primary/20 bg-primary/10 text-primary text-[0.65rem] uppercase"
              >
                {category.title}
              </Badge>
            ))}
          </div>
        )}

        <h2 className="text-2xl leading-tight font-extrabold tracking-tight sm:text-3xl">
          <Link href={`/blog/${post.slug}`} className="hover:text-primary transition-colors">
            {post.title}
          </Link>
        </h2>

        {post.excerpt && (
          <p className="text-muted-foreground line-clamp-3 leading-relaxed">{post.excerpt}</p>
        )}

        <div className="text-muted-foreground flex flex-wrap items-center gap-x-4 gap-y-2 text-sm">
          {post.dateLabel && (
            <span className="flex items-center gap-1.5">
              <Calendar className="size-4" />
              {post.dateLabel}
            </span>
          )}
          <span className="flex items-center gap-1.5">
            <User className="size-4" />
            {post.authorName}
          </span>
        </div>

        <div className="mt-auto pt-2">
          <Link
            href={`/blog/${post.slug}`}
            className={cn(buttonVariants({ variant: 'default' }), 'gap-2')}
          >
            Mehr lesen
            <ArrowRight data-icon="inline-end" />
          </Link>
        </div>
      </div>
    </Card>
  )
}
