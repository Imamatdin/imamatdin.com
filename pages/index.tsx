import { Box, Text, VStack, Link } from '@chakra-ui/react';
import NextLink from 'next/link';

export default function Home() {
  return (
    <VStack align="flex-start" spacing={6} width="100%" fontFamily="mono" fontSize="14px">
      <Text color="text" lineHeight="1.8">
        Hi, I&apos;m Imamatdin. From Nukus, Karakalpakstan, now in Tashkent. Building,
        reading, and figuring things out.
      </Text>

      <Text color="text" lineHeight="1.8">
        I love building systems at the intersection of AI, robotics, and mechanical
        engineering. On a gap year right now, spending it building. Most recently, my team
        won the National AI Hackathon in Tashkent with{' '}
        <Link as={NextLink} href="/projects/lagrange-rx" color="accent">LAGRANGE Rx</Link>.
      </Text>

      <Text color="text" lineHeight="1.8">
        I write to understand what I think. If I can&apos;t explain something in writing,
        I don&apos;t really understand it.
      </Text>

      <Box>
        <Text fontWeight="bold" mb={2} color="text">What I&apos;m building:</Text>
        <Box as="ul" pl={4} listStyleType="disc">
          <Text as="li" mb={1} color="subtle" lineHeight="1.8">Environmental AI — foundation models on satellite data for the Aral Sea basin</Text>
          <Text as="li" mb={1} color="subtle" lineHeight="1.8">Datacenter cooling — deep reinforcement learning</Text>
          <Text as="li" mb={1} color="subtle" lineHeight="1.8">Automation — workflow and CRM systems for clients, through Flowcored</Text>
          <Text as="li" color="subtle" lineHeight="1.8">Developer tooling — a custom agentic OS</Text>
        </Box>
      </Box>

      <Text color="text" lineHeight="1.8">
        I read several books at once — usually one fiction, one non-fiction, and something
        philosophical. Russian literature mostly (Dostoevsky, Tolstoy, Chekhov), plus
        Nietzsche, Camus, Aristotle, and Karakalpak poetry — Ibrayim Yusupov especially.
      </Text>

      <Text color="text" lineHeight="1.8">
        Uzbek, Karakalpak and Russian are native, English is C1, and German and Korean
        are in progress. Each one unlocks a different way of thinking.
      </Text>

      <Text color="text" lineHeight="1.8">
        I&apos;m open to internships, freelance builds and compute sponsorship. If any of this
        is interesting to you, say hi.
      </Text>

      <Text color="subtle" lineHeight="1.8">
        Things I&apos;ve built are under{' '}
        <Link as={NextLink} href="/projects" color="accent">projects</Link>
        {', books under '}
        <Link as={NextLink} href="/library" color="accent">library</Link>
        {', and the rest of me under '}
        <Link as={NextLink} href="/about" color="accent">about</Link>
        {'.'}
      </Text>
    </VStack>
  );
}
