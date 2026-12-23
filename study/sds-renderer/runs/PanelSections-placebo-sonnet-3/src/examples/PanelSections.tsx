import { Flex, FlexItem, Section } from "layout";
import { Image, Text, TextContentHeading, TextTitleHero } from "primitives";

const photo = (seed: string) => `https://picsum.photos/seed/${seed}/1200/900`;

export function PanelSections() {
  return (
    <>
      <Section variant="brand" padding="1600">
        <Flex container>
          <Image
            alt="Mountain landscape"
            src="https://picsum.photos/seed/mountain/2400/1000"
            size="fill"
            aspectRatio="fill"
            style={{ aspectRatio: "2.5 / 1", objectFit: "cover" }}
          />
        </Flex>
      </Section>

      <Section variant="subtle" padding="1600">
        <Flex container gap="1200" type="half" alignSecondary="center">
          <FlexItem size="half">
            <Image
              alt="Forest path"
              src={photo("forest")}
              size="fill"
              aspectRatio="4-3"
            />
          </FlexItem>
          <FlexItem size="half">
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
        <Flex container gap="1200" type="half" alignSecondary="center">
          <FlexItem size="half">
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
          <FlexItem size="half">
            <Image
              alt="City skyline"
              src={photo("city")}
              size="fill"
              aspectRatio="4-3"
            />
          </FlexItem>
        </Flex>
      </Section>

      <Section variant="subtle" padding="1600">
        <Flex container gap="1200" type="half">
          <FlexItem size="half">
            <Image
              alt="Desert dunes"
              src={photo("desert")}
              size="fill"
              aspectRatio="4-3"
            />
          </FlexItem>
          <FlexItem size="half">
            <Image
              alt="Ocean waves"
              src={photo("ocean")}
              size="fill"
              aspectRatio="4-3"
            />
          </FlexItem>
        </Flex>
      </Section>

      <Section
        variant="image"
        src="https://picsum.photos/seed/hero/2400/1200"
        padding="4000"
      >
        <Flex container alignPrimary="center">
          <TextTitleHero>Join us today.</TextTitleHero>
        </Flex>
      </Section>
    </>
  );
}
