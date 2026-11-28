import { Flex, FlexItem, Section } from "layout";
import "./panel-sections.css";
import { Image, Text, TextContentHeading, TextTitleHero } from "primitives";

const photo = (seed: string, w: number, h: number) =>
  `https://picsum.photos/seed/${seed}/${w}/${h}`;

function Photo({ alt, seed }: { alt: string; seed: string }) {
  return (
    <FlexItem size="half">
      <Image
        alt={alt}
        src={photo(seed, 800, 600)}
        size="fill"
        aspectRatio="16-9"
      />
    </FlexItem>
  );
}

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
    <FlexItem size="half">
      <Flex direction="column" gap="600">
        <TextContentHeading heading={heading} subheading={subheading} />
        {paragraphs.map((p) => (
          <Text key={p}>{p}</Text>
        ))}
      </Flex>
    </FlexItem>
  );
}

export function PanelSections() {
  return (
    <>
      <Section variant="brand" padding="1600">
        <Flex container>
          <Image
            alt="Mountain landscape"
            src={photo("mountain", 1200, 480)}
            size="fill"
            aspectRatio="fill"
            className="panel-sections-wide"
          />
        </Flex>
      </Section>

      <Section variant="subtle" padding="1600">
        <Flex container type="half" gap="1200" alignSecondary="center">
          <Photo alt="Forest path" seed="forest" />
          <TextBlock
            heading="Explore Nature"
            subheading="Discover the outdoors"
            paragraphs={[
              "Experience the beauty of the world through breathtaking landscapes and serene environments.",
              "From tranquil forests to majestic mountains, immerse yourself in the wonders of nature. Whether you're seeking adventure or relaxation, the outdoors offers endless possibilities for exploration and inspiration.",
            ]}
          />
        </Flex>
      </Section>

      <Section variant="neutral" padding="1600">
        <Flex container type="half" gap="1200" alignSecondary="center">
          <TextBlock
            heading="Urban Escapes"
            subheading="City adventures await"
            paragraphs={[
              "Dive into the vibrant life of the city. Discover hidden gems, bustling streets, and cultural landmarks.",
              "Cities are alive with energy, offering unique experiences at every corner. From art galleries to cozy cafes, there's always something new to explore and enjoy.",
            ]}
          />
          <Photo alt="City skyline" seed="city" />
        </Flex>
      </Section>

      <Section variant="subtle" padding="1600">
        <Flex container type="half" gap="1200">
          <Photo alt="Desert dunes" seed="desert" />
          <Photo alt="Ocean waves" seed="ocean" />
        </Flex>
      </Section>

      <Section variant="image" src={photo("hero", 1600, 800)} padding="4000">
        <Flex direction="column" alignPrimary="center" alignSecondary="center">
          <TextTitleHero>Join us today.</TextTitleHero>
        </Flex>
      </Section>
    </>
  );
}
