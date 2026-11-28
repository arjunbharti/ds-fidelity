import { Flex, FlexItem, Section } from "layout";
import "./panel-sections.css";
import { Image, Text, TextContentHeading, TextTitleHero } from "primitives";

const photo = (seed: string, w = 800, h = 600) =>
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
    <Flex direction="column" gap="600" alignPrimary="center">
      <TextContentHeading heading={heading} subheading={subheading} />
      {paragraphs.map((p) => (
        <Text key={p}>{p}</Text>
      ))}
    </Flex>
  );
}

export function PanelSections() {
  const nature = (
    <TextBlock
      heading="Explore Nature"
      subheading="Discover the outdoors"
      paragraphs={[
        "Experience the beauty of the world through breathtaking landscapes and serene environments.",
        "From tranquil forests to majestic mountains, immerse yourself in the wonders of nature. Whether you're seeking adventure or relaxation, the outdoors offers endless possibilities for exploration and inspiration.",
      ]}
    />
  );
  const urban = (
    <TextBlock
      heading="Urban Escapes"
      subheading="City adventures await"
      paragraphs={[
        "Dive into the vibrant life of the city. Discover hidden gems, bustling streets, and cultural landmarks.",
        "Cities are alive with energy, offering unique experiences at every corner. From art galleries to cozy cafes, there's always something new to explore and enjoy.",
      ]}
    />
  );

  return (
    <>
      <Section variant="brand" padding="1600" className="panel-section">
        <Image
          alt="Mountain landscape"
          src={photo("mountain", 1200, 480)}
          size="large"
          aspectRatio="fill"
        />
      </Section>
      <Section variant="subtle" padding="1600" className="panel-section">
        <Flex gap="1200" alignSecondary="center" type="half">
          <FlexItem size="half">
            <Image
              alt="Forest path"
              src={photo("forest")}
              size="fill"
              aspectRatio="16-9"
            />
          </FlexItem>
          <FlexItem size="half">{nature}</FlexItem>
        </Flex>
      </Section>
      <Section variant="neutral" padding="1600" className="panel-section">
        <Flex gap="1200" alignSecondary="center" type="half">
          <FlexItem size="half">{urban}</FlexItem>
          <FlexItem size="half">
            <Image
              alt="City skyline"
              src={photo("city")}
              size="fill"
              aspectRatio="16-9"
            />
          </FlexItem>
        </Flex>
      </Section>
      <Section variant="subtle" padding="1600" className="panel-section">
        <Flex gap="1200" type="half">
          <FlexItem size="half">
            <Image
              alt="Desert dunes"
              src={photo("desert")}
              size="fill"
              aspectRatio="16-9"
            />
          </FlexItem>
          <FlexItem size="half">
            <Image
              alt="Ocean waves"
              src={photo("ocean")}
              size="fill"
              aspectRatio="16-9"
            />
          </FlexItem>
        </Flex>
      </Section>
      <Section variant="image" src={photo("hero", 1280, 600)} padding="4000">
        <Flex
          container
          direction="column"
          alignPrimary="center"
          alignSecondary="center"
        >
          <TextTitleHero>Join us today.</TextTitleHero>
        </Flex>
      </Section>
    </>
  );
}
