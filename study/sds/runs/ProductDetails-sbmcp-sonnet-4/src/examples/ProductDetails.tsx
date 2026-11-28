import { useMediaQuery } from "hooks";
import { IconShoppingBag } from "icons";
import { Flex, FlexItem, Section } from "layout";
import {
  Accordion,
  AccordionItem,
  Button,
  Image,
  SelectField,
  SelectItem,
  Tag,
  Text,
  TextHeading,
  TextList,
  TextListItem,
  TextPrice,
} from "primitives";

const COLORS = ["Black", "Gray", "Blue", "Red", "White"];
const QUANTITIES = ["1", "2", "3", "4", "5"];
const DETAILS = [
  "Adjustable height and tilt",
  "Breathable mesh backrest",
  "360° swivel base",
  "Weight capacity: 250 lbs",
  "Easy assembly required",
];

export function ProductDetails() {
  const { isMobile } = useMediaQuery();
  const flexGap = isMobile ? "600" : "1200";
  const sectionPadding = isMobile ? "600" : "1600";

  const handleAdd = () => {};

  return (
    <Section padding={sectionPadding}>
      <Flex container wrap gap={flexGap} alignSecondary="start">
        <FlexItem size="major">
          <Image
            src="https://picsum.photos/seed/Modern%20office/1200/900"
            alt="Black ergonomic office chair"
            aspectRatio="4-3"
            size="fill"
          />
        </FlexItem>
        <FlexItem size="major">
          <Flex direction="column" gap="400" alignSecondary="stretch">
            <Flex gap="200" alignSecondary="center">
              <TextHeading>Ergonomic Office Chair</TextHeading>
              <Tag scheme="positive">30% Off</Tag>
            </Flex>
            <TextPrice currency="$" price="129.99" />
            <Text>
              Experience all-day comfort with our Ergonomic Office Chair,
              featuring adjustable lumbar support, breathable mesh back, and
              smooth-rolling casters. Perfect for home or office use.
            </Text>
            <Flex gap="200" alignSecondary="end">
              <SelectField label="Color" placeholder="Select color...">
                {COLORS.map((c) => (
                  <SelectItem key={c} id={c}>
                    {c}
                  </SelectItem>
                ))}
              </SelectField>
              <SelectField label="Quantity" placeholder="Select quantity...">
                {QUANTITIES.map((q) => (
                  <SelectItem key={q} id={q}>
                    {q}
                  </SelectItem>
                ))}
              </SelectField>
              <Button variant="primary" onPress={handleAdd}>
                Add
                <IconShoppingBag aria-hidden="true" />
              </Button>
            </Flex>
            <Accordion>
              <AccordionItem title="Product Details">
                <TextList>
                  {DETAILS.map((d) => (
                    <TextListItem key={d}>{d}</TextListItem>
                  ))}
                </TextList>
              </AccordionItem>
            </Accordion>
          </Flex>
        </FlexItem>
      </Flex>
    </Section>
  );
}
