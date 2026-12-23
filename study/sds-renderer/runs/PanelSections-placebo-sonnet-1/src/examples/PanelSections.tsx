import { Flex, FlexItem, Section } from "layout";
import { Image, Text, TextContentHeading, TextContentTitle } from "primitives";

const photo = (seed: string, w: number, h: number) =>
  `https://picsum.photos/seed/${seed}/${w}/${h}`;

export function PanelSections() {
  return (
    <>
      <Section variant="brand" padding="800">
        <Flex container>
          <Image
            alt="Mountain landscape"
            src={photo("mountain", 1200, 480)}
            size="fill"
            aspectRatio="fill"
            style={{ aspectRatio: "5 / 2", objectFit: "cover" }}
          />
        </Flex>
      </Section>

      <Section padding="800">
        <Flex container gap="800" alignSecondary="center" type="half">
          <FlexItem size="half">
            <Image
              alt="Forest path"
              src={photo("forest", 800, 600)}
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

      <Section variant="neutral" padding="800">
        <Flex container gap="800" alignSecondary="center" type="half">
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
              src={photo("city", 800, 600)}
              size="fill"
              aspectRatio="4-3"
            />
          </FlexItem>
        </Flex>
      </Section>

      <Section padding="800">
        <Flex container gap="800" type="half">
          <FlexItem size="half">
            <Image
              alt="Desert dunes"
              src={photo("desert", 800, 600)}
              size="fill"
              aspectRatio="4-3"
            />
          </FlexItem>
          <FlexItem size="half">
            <Image
              alt="Ocean waves"
              src={photo("ocean", 800, 600)}
              size="fill"
              aspectRatio="4-3"
            />
          </FlexItem>
        </Flex>
      </Section>

      <Section variant="image" src={photo("hero", 1600, 900)} padding="4000">
        <Flex container alignPrimary="center" alignSecondary="center">
          <TextContentTitle align="center" title="Join us today." />
        </Flex>
      </Section>
    </>
  );
}
