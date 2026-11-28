import { Flex, FlexItem, Section } from "layout";
import { Image, Text, TextContentHeading, TextTitleHero } from "primitives";

export function PanelSections() {
  return (
    <>
      <Section variant="brand" padding="1600">
        <Image
          alt="Mountain landscape"
          src="https://picsum.photos/seed/mountain/1200/480"
          size="fill"
        />
      </Section>

      <Section variant="subtle" padding="1600">
        <Flex gap="1600" alignSecondary="center" type="half">
          <Image
            alt="Forest path"
            src="https://picsum.photos/seed/forest/800/600"
            aspectRatio="4-3"
            size="fill"
          />
          <FlexItem>
            <Flex direction="column" gap="400">
              <TextContentHeading
                heading="Explore Nature"
                subheading="Discover the outdoors"
              />
              <Text>
                Experience the beauty of the world through breathtaking
                landscapes and serene environments.
              </Text>
              <Text>
                From tranquil forests to majestic mountains, immerse yourself in
                the wonders of nature. Whether you're seeking adventure or
                relaxation, the outdoors offers endless possibilities for
                exploration and inspiration.
              </Text>
            </Flex>
          </FlexItem>
        </Flex>
      </Section>

      <Section variant="neutral" padding="1600">
        <Flex gap="1600" alignSecondary="center" type="half">
          <FlexItem>
            <Flex direction="column" gap="400">
              <TextContentHeading
                heading="Urban Escapes"
                subheading="City adventures await"
              />
              <Text>
                Dive into the vibrant life of the city. Discover hidden gems,
                bustling streets, and cultural landmarks.
              </Text>
              <Text>
                Cities are alive with energy, offering unique experiences at
                every corner. From art galleries to cozy cafes, there's always
                something new to explore and enjoy.
              </Text>
            </Flex>
          </FlexItem>
          <Image
            alt="City skyline"
            src="https://picsum.photos/seed/city/800/600"
            aspectRatio="4-3"
            size="fill"
          />
        </Flex>
      </Section>

      <Section variant="subtle" padding="1600">
        <Flex gap="1600" type="half">
          <Image
            alt="Desert dunes"
            src="https://picsum.photos/seed/desert/800/600"
            aspectRatio="4-3"
            size="fill"
          />
          <Image
            alt="Ocean waves"
            src="https://picsum.photos/seed/ocean/800/600"
            aspectRatio="4-3"
            size="fill"
          />
        </Flex>
      </Section>

      <Section
        variant="image"
        src="https://picsum.photos/seed/hero/1600/800"
        padding="4000"
      >
        <Flex alignPrimary="center" direction="column" alignSecondary="center">
          <TextTitleHero>Join us today.</TextTitleHero>
        </Flex>
      </Section>
    </>
  );
}
