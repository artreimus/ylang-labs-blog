import { allAuthors, allBlogs, allProjects } from 'contentlayer/generated'
import { sortPosts } from 'pliny/utils/contentlayer'
import { imageSource } from '../data/media'

// Keep full documents, including MDX and unpublished work, on the server.
const names = new Map(allAuthors.map(({ slug, name }) => [slug, name]))

export const posts = sortPosts(allBlogs.filter((post) => !post.draft)).map(
  ({ slug, title, date, summary, tags, readingTime, images, cardImage }) => ({
    slug,
    title,
    date,
    summary,
    tags: tags ?? [],
    readingTime: { text: readingTime.text },
    image: imageSource(images?.[0] || cardImage),
    cardImage: cardImage && imageSource(cardImage),
  })
)

export const projects = sortPosts(allProjects.filter((project) => !project.draft)).map(
  ({ slug, path, title, description, tags, authors, image, cardImage, github, demo }) => ({
    slug,
    path,
    title,
    description,
    tags: tags ?? [],
    github,
    demo,
    authorName: authors?.[0] && (names.get(authors[0]) ?? authors[0]),
    image: image && imageSource(image),
    cardImage: cardImage && imageSource(cardImage),
  })
)

export type BlogSummary = (typeof posts)[number]
export type ProjectSummary = (typeof projects)[number]
