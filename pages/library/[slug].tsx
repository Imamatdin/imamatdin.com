import { GetStaticPaths, GetStaticProps } from 'next';
import { Box, Container, Heading, Text, VStack, Divider, Link as ChakraLink } from '@chakra-ui/react';
import { getAllBooks, getBookBySlug, Book } from '../../lib/books';
import { MDXRemote, MDXRemoteSerializeResult } from 'next-mdx-remote';
import { serialize } from 'next-mdx-remote/serialize';
import { NextSeo } from 'next-seo';
import NextLink from 'next/link';
import { Eyebrow } from '../../components/Eyebrow';
import { BookCover } from '../../components/library/BookCover';

interface BookPageProps {
  book: Book;
  mdxSource: MDXRemoteSerializeResult;
}

export default function BookPage({ book, mdxSource }: BookPageProps) {
  const foundations = book.collection === 'foundations';
  const libraryHref = foundations ? '/library?collection=foundations' : '/library';
  return (
    <>
      <NextSeo
        title={`${book.title} | Library`}
        description={`My notes and reflections on ${book.title} by ${book.author}`}
      />

      <Container maxW="650px" py={4}>
        <VStack align="stretch" spacing={6}>
          <Eyebrow>
            <NextLink href={libraryHref} className="ink-link">
              library
            </NextLink>{' '}
            / {[foundations ? 'foundations' : null, book.kind && book.kind !== 'book' ? book.kind : null, book.status === 'finished' ? 'read' : 'reading / started'].filter(Boolean).join(' · ')}
          </Eyebrow>

          <Box w="132px" h="198px">
            <BookCover src={book.coverImage} fallback={book.coverFallback} title={book.title}
              author={book.author} alt={`Cover of ${book.title}`} eager />
          </Box>

          {/* Book Header */}
          <VStack align="flex-start" spacing={2}>
            <Heading
              fontFamily="mono"
              fontSize="xl"
              fontWeight="bold"
              lineHeight="1.3"
              color="text"
            >
              {book.title}
            </Heading>

            <Text fontFamily="mono" fontSize="14px" color="subtle">
              by {book.author}
            </Text>

            {book.rating && (
              <Text fontFamily="mono" fontSize="12px" color="subtle">
                Rating: {book.rating}/10
              </Text>
            )}

          </VStack>

          <Divider borderColor="border" />

          {/* Book Notes/Content */}
          <Box
            fontFamily="mono"
            fontSize="14px"
            lineHeight="1.8"
            color="text"
            sx={{
              '& h1, & h2, & h3': {
                fontFamily: 'mono',
                color: "text",
                mt: 6,
                mb: 3
              },
              '& h1': { fontSize: 'lg', fontWeight: 'bold' },
              '& h2': { fontSize: 'md', fontWeight: 'bold' },
              '& h3': { fontSize: 'md', fontWeight: 'semibold' },
              '& p': { mb: 4, lineHeight: 1.8 },
              '& ul, & ol': { pl: 5, mb: 4 },
              '& li': { mb: 1 },
              '& blockquote': {
                borderLeft: '2px solid',
                "border": "border",
                pl: 4,
                py: 1,
                fontStyle: 'italic',
                color: "subtle"
              },
              '& code': {
                fontFamily: 'mono',
                fontSize: 'sm',
                color: "text"
              },
              '& a': {
                color: "accent",
                textDecoration: 'underline',
                _hover: { opacity: 0.7 }
              }
            }}
          >
            <MDXRemote {...mdxSource} />
          </Box>

          {/* Back to Library Link */}
          <Box pt={6} borderTop="1px solid" borderColor="border">
            <NextLink href={libraryHref} passHref legacyBehavior>
              <ChakraLink
                fontFamily="mono"
                fontSize="sm"
                color="subtle"
                _hover={{ color: "text" }}
              >
                ← Back to Library
              </ChakraLink>
            </NextLink>
          </Box>
        </VStack>
      </Container>
    </>
  );
}

export const getStaticPaths: GetStaticPaths = async () => {
  const books = getAllBooks();

  const paths = books.map((book) => ({
    params: { slug: book.slug },
  }));

  return {
    paths,
    fallback: false,
  };
};

export const getStaticProps: GetStaticProps<BookPageProps> = async ({ params }) => {
  const slug = params?.slug as string;
  const book = getBookBySlug(slug);

  if (!book) {
    return {
      notFound: true,
    };
  }

  const mdxSource = await serialize(book.content || '');

  const { content, ...bookWithoutContent } = book;

  return {
    props: {
      book: bookWithoutContent as Book,
      mdxSource,
    },
  };
};
