import { useMediaQuery } from "hooks";
import { Flex, Section } from "layout";
import { Image, Text, TextContentHeading } from "primitives";
import "./panelSections.css";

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
    <Flex direction="column" gap="600">
      <TextContentHeading heading={heading} subheading={subheading} />
      {paragraphs.map((p) => (
        <Text key={p}>{p}</Text>
      ))}
    </Flex>
  );
}

export function PanelSections() {
  const { isMobile } = useMediaQuery();
  const dir = isMobile ? "column" : "row";
  const gap = isMobile ? "600" : "1200";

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
  const city = (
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
        <div className="panel-wide">
          <Image
            alt="Mountain landscape"
            src={photo("mountain", 1200, 480)}
            size="fill"
            aspectRatio="fill"
          />
        </div>
      </Section>

      <Section variant="subtle" padding="1600" className="panel-section">
        <Flex
          direction={dir}
          gap={gap}
          alignSecondary="center"
          className="panel-columns"
        >
          <Image
            alt="Forest path"
            src={photo("forest")}
            size="fill"
            aspectRatio="fill"
          />
          {nature}
        </Flex>
      </Section>

      <Section variant="neutral" padding="1600" className="panel-section">
        <Flex
          direction={dir}
          gap={gap}
          alignSecondary="center"
          className="panel-columns"
        >
          {city}
          <Image
            alt="City skyline"
            src={photo("city")}
            size="fill"
            aspectRatio="fill"
          />
        </Flex>
      </Section>

      <Section variant="subtle" padding="1600" className="panel-section">
        <Flex direction={dir} gap={gap} className="panel-columns">
          <Image
            alt="Desert dunes"
            src={photo("desert")}
            size="fill"
            aspectRatio="fill"
          />
          <Image
            alt="Ocean waves"
            src={photo("ocean")}
            size="fill"
            aspectRatio="fill"
          />
        </Flex>
      </Section>

      <Section
        variant="image"
        src={photo("hero", 1600, 900)}
        padding="4000"
        className="panel-hero"
      >
        <h2>Join us today.</h2>
      </Section>
    </>
  );
}
