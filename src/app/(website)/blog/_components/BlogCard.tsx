import React from 'react'
import Link from 'next/link'
import { ArrowRight, Calendar, Newspaper, User } from 'lucide-react'

import { Badge } from '@/components/ui/badge'
import { buttonVariants } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { cn } from '@/lib/utils'

import type { BlogListItem } from '../_utils'

export function BlogCard({ post }: { post: BlogListItem }) {
  const { slug, dateLabel, title, authorName, categories, excerpt } = post

  return (
    <Card className="flex h-full flex-col gap-6 overflow-hidden py-0 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl">
      <div className="from-primary/20 via-secondary/10 to-bdkj-yellow/25 relative aspect-4/3 overflow-hidden bg-linear-to-br">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0">
          <div className="bg-secondary/30 absolute -top-10 -right-10 size-32 rounded-full blur-2xl" />
          <div className="bg-bdkj-yellow/30 absolute -bottom-10 -left-10 size-32 rounded-full blur-2xl" />
          <div className="border-primary/20 absolute top-4 right-4 size-10 rotate-12 rounded-xl border-2" />
        </div>
        <div className="relative flex h-full items-center justify-center">
          <Newspaper className="text-primary/60 size-10 -rotate-6" aria-hidden="true" />
        </div>
      </div>

      <CardHeader className="gap-3 pb-2">
        {categories.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {categories.slice(0, 2).map((category) => (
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
        <CardTitle className="text-lg leading-snug">
          <Link
            href={`/blog/${slug}`}
            className="text-foreground hover:text-primary transition-colors"
          >
            {title}
          </Link>
        </CardTitle>
        <CardDescription className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs">
          {dateLabel && (
            <span className="flex items-center gap-1">
              <Calendar className="size-3" />
              {dateLabel}
            </span>
          )}
          <span className="flex items-center gap-1">
            <User className="size-3" />
            {authorName}
          </span>
        </CardDescription>
      </CardHeader>

      <CardContent className="grow">
        {excerpt && (
          <p className="text-muted-foreground line-clamp-2 text-sm leading-relaxed">{excerpt}</p>
        )}
      </CardContent>

      <CardFooter className="mt-auto pb-6">
        <Link
          href={`/blog/${slug}`}
          className={cn(
            buttonVariants({ variant: 'ghost', size: 'sm' }),
            'group w-full justify-between',
          )}
        >
          Mehr lesen
          <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
        </Link>
      </CardFooter>
    </Card>
  )
}
