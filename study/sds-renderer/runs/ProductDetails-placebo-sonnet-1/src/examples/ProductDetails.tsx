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
  TextList,
  TextListItem,
  TextPrice,
  TextSubheading,
} from "primitives";

const colors = ["Black", "Gray", "Blue", "Red", "White"];
const quantities = ["1", "2", "3", "4", "5"];
const features = [
  "Adjustable height and tilt",
  "Breathable mesh backrest",
  "360° swivel base",
  "Weight capacity: 250 lbs",
  "Easy assembly required",
];

export function ProductDetails() {
  const { isMobile } = useMediaQuery();
  return (
    <Section padding={isMobile ? "600" : "1200"}>
      <Flex
        container
        direction={isMobile ? "column" : "row"}
        gap="800"
        alignSecondary="start"
      >
        <FlexItem size="half">
          <Image
            src="https://picsum.photos/seed/Modern%20office/1200/900"
            alt="Black ergonomic office chair"
            aspectRatio="4-3"
            size="fill"
          />
        </FlexItem>
        <FlexItem size="half">
          <Flex direction="column" gap="400" alignSecondary="stretch">
            <Flex gap="200" alignSecondary="center">
              <TextSubheading>Ergonomic Office Chair</TextSubheading>
              <Tag scheme="positive">30% Off</Tag>
            </Flex>
            <TextPrice currency="$" price="129.99" />
            <Text>
              Experience all-day comfort with our Ergonomic Office Chair,
              featuring adjustable lumbar support, breathable mesh back, and
              smooth-rolling casters. Perfect for home or office use.
            </Text>
            <Flex gap="200" alignSecondary="end">
              <FlexItem size="fill">
                <SelectField label="Color" placeholder="Select color...">
                  {colors.map((c) => (
                    <SelectItem key={c} id={c}>
                      {c}
                    </SelectItem>
                  ))}
                </SelectField>
              </FlexItem>
              <FlexItem size="fill">
                <SelectField label="Quantity" placeholder="Select quantity...">
                  {quantities.map((q) => (
                    <SelectItem key={q} id={q}>
                      {q}
                    </SelectItem>
                  ))}
                </SelectField>
              </FlexItem>
              <Button variant="primary" onPress={() => {}}>
                Add <IconShoppingBag />
              </Button>
            </Flex>
            <Accordion>
              <AccordionItem title="Product Details" id="details">
                <TextList>
                  {features.map((f) => (
                    <TextListItem key={f}>{f}</TextListItem>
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
