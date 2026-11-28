import { Hero, Panel } from "compositions";
import { Flex, FlexItem, Section } from "layout";
import { Image, Text, TextContentHeading, TextTitleHero } from "primitives";

const photo = (seed: string, width: number, height: number) =>
  `https://picsum.photos/seed/${seed}/${width}/${height}`;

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
    <Flex direction="column" gap="600">
      <TextContentHeading heading={heading} subheading={subheading} />
      {paragraphs.map((paragraph) => (
        <Text key={paragraph}>{paragraph}</Text>
      ))}
    </Flex>
  );
}

export function PanelSections() {
  return (
    <>
      <Section variant="brand" padding="1600">
        <Panel>
          <Image
            alt="Mountain landscape"
            src={photo("mountain", 1200, 480)}
            aspectRatio="fill"
            size="large"
          />
        </Panel>
      </Section>

      <Section variant="stroke" padding="1600">
        <Panel type="half" gap="1200" alignSecondary="center">
          <FlexItem size="half">
            <Image
              alt="Forest path"
              src={photo("forest", 800, 600)}
              aspectRatio="4-3"
              size="medium"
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
        </Panel>
      </Section>

      <Section variant="neutral" padding="1600">
        <Panel type="half" gap="1200" alignSecondary="center">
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
              src={photo("city", 800, 600)}
              aspectRatio="4-3"
              size="medium"
            />
          </FlexItem>
        </Panel>
      </Section>

      <Section variant="stroke" padding="1600">
        <Panel type="half" gap="1200">
          <FlexItem size="half">
            <Image
              alt="Desert dunes"
              src={photo("desert", 800, 600)}
              aspectRatio="4-3"
              size="medium"
            />
          </FlexItem>
          <FlexItem size="half">
            <Image
              alt="Ocean waves"
              src={photo("ocean", 800, 600)}
              aspectRatio="4-3"
              size="medium"
            />
          </FlexItem>
        </Panel>
      </Section>

      <Hero variant="image" src={photo("hero", 1600, 900)} padding="4000">
        <TextTitleHero>Join us today.</TextTitleHero>
      </Hero>
    </>
  );
}
