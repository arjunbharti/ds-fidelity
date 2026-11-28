import { Flex, FlexItem, Section } from "layout";
import { Image, Text, TextContentHeading, TextContentTitle } from "primitives";

const pic = (seed: string, w: number, h: number) =>
  `https://picsum.photos/seed/${seed}/${w}/${h}`;

function TextBlock({
  heading,
  subheading,
  paragraphs,
}: {
  heading: string;
  subheading: string;
  paragraphs: string[];
}) {
  return (
    <Flex direction="column" gap="400" alignPrimary="center">
      <TextContentHeading heading={heading} subheading={subheading} />
      <Flex direction="column" gap="600">
        {paragraphs.map((p) => (
          <Text key={p}>{p}</Text>
        ))}
      </Flex>
    </Flex>
  );
}

export function PanelSections() {
  return (
    <>
      <Section variant="brand" padding="1600">
        <Flex container>
          <Image
            alt="Mountain landscape"
            src={pic("mountain", 1200, 480)}
            size="large"
            aspectRatio="fill"
          />
        </Flex>
      </Section>

      <Section variant="stroke" padding="1600">
        <Flex container gap="1200" type="half" alignSecondary="center">
          <FlexItem size="half">
            <Image
              alt="Forest path"
              src={pic("forest", 800, 600)}
              size="fill"
              aspectRatio="16-9"
            />
          </FlexItem>
          <FlexItem size="half">
            <TextBlock
              heading="Explore Nature"
              subheading="Discover the outdoors"
              paragraphs={[
                "Experience the beauty of the world through breathtaking landscapes and serene environments.",
                "From tranquil forests to majestic mountains, immerse yourself in the wonders of nature. Whether you're seeking adventure or relaxation, the outdoors offers endless possibilities for exploration and inspiration.",
              ]}
            />
          </FlexItem>
        </Flex>
      </Section>

      <Section variant="neutral" padding="1600">
        <Flex container gap="1200" type="half" alignSecondary="center">
          <FlexItem size="half">
            <TextBlock
              heading="Urban Escapes"
              subheading="City adventures await"
              paragraphs={[
                "Dive into the vibrant life of the city. Discover hidden gems, bustling streets, and cultural landmarks.",
                "Cities are alive with energy, offering unique experiences at every corner. From art galleries to cozy cafes, there's always something new to explore and enjoy.",
              ]}
            />
          </FlexItem>
          <FlexItem size="half">
            <Image
              alt="City skyline"
              src={pic("city", 800, 600)}
              size="fill"
              aspectRatio="16-9"
            />
          </FlexItem>
        </Flex>
      </Section>

      <Section variant="stroke" padding="1600">
        <Flex container gap="1200" type="half">
          <FlexItem size="half">
            <Image
              alt="Desert dunes"
              src={pic("desert", 800, 600)}
              size="fill"
              aspectRatio="16-9"
            />
          </FlexItem>
          <FlexItem size="half">
            <Image
              alt="Ocean waves"
              src={pic("ocean", 800, 600)}
              size="fill"
              aspectRatio="16-9"
            />
          </FlexItem>
        </Flex>
      </Section>

      <Section variant="image" src={pic("hero", 1600, 800)} padding="4000">
        <Flex container alignPrimary="center" alignSecondary="center">
          <TextContentTitle align="center" title="Join us today." />
        </Flex>
      </Section>
    </>
  );
}
