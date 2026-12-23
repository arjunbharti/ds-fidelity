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

const colors = ["Black", "Gray", "Blue", "Red", "White"];
const quantities = ["1", "2", "3", "4", "5"];
const details = [
  "Adjustable height and tilt",
  "Breathable mesh backrest",
  "360° swivel base",
  "Weight capacity: 250 lbs",
  "Easy assembly required",
];

export function ProductDetails() {
  const handleAdd = () => {
    // Add to cart: no-op for now
  };

  return (
    <Section padding="1600" variant="subtle">
      <Flex container direction="row" type="half" gap="1200">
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
            <Flex direction="row" gap="200" alignSecondary="center">
              <TextHeading>Ergonomic Office Chair</TextHeading>
              <Tag scheme="positive" variant="secondary">
                30% Off
              </Tag>
            </Flex>
            <TextPrice currency="$" price="129.99" />
            <Text>
              Experience all-day comfort with our Ergonomic Office Chair,
              featuring adjustable lumbar support, breathable mesh back, and
              smooth-rolling casters. Perfect for home or office use.
            </Text>
            <Flex direction="row" gap="200" alignSecondary="end">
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
              <Button variant="primary" onPress={handleAdd}>
                Add <IconShoppingBag />
              </Button>
            </Flex>
            <Accordion>
              <AccordionItem title="Product Details">
                <TextList>
                  {details.map((d) => (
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
