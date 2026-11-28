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
import { useState } from "react";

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
  const [color, setColor] = useState<string | number | null>(null);
  const [quantity, setQuantity] = useState<string | number | null>(null);

  const handleAdd = () => {
    // TODO: add to cart
  };

  return (
    <Section padding={isMobile ? "600" : "1600"} variant="neutral">
      <Flex container wrap gap="1200" alignSecondary="start">
        <FlexItem size="half">
          <Image
            alt="Ergonomic Office Chair"
            src="https://picsum.photos/seed/Modern%20office/1200/900"
            aspectRatio="4-3"
            size="fill"
          />
        </FlexItem>
        <FlexItem size="half">
          <Flex direction="column" alignSecondary="stretch" gap="400">
            <Flex alignSecondary="center" gap="200" wrap>
              <TextHeading>Ergonomic Office Chair</TextHeading>
              <Tag scheme="positive">30% Off</Tag>
            </Flex>
            <TextPrice currency="$" price="129.99" />
            <Text>
              Experience all-day comfort with our Ergonomic Office Chair,
              featuring adjustable lumbar support, breathable mesh back, and
              smooth-rolling casters. Perfect for home or office use.
            </Text>
            <Flex alignSecondary="end" gap="200">
              <SelectField
                label="Color"
                placeholder="Select color..."
                selectedKey={color}
                onSelectionChange={setColor}
              >
                {COLORS.map((c) => (
                  <SelectItem key={c} id={c}>
                    {c}
                  </SelectItem>
                ))}
              </SelectField>
              <SelectField
                label="Quantity"
                placeholder="Select quantity..."
                selectedKey={quantity}
                onSelectionChange={setQuantity}
              >
                {QUANTITIES.map((q) => (
                  <SelectItem key={q} id={q}>
                    {q}
                  </SelectItem>
                ))}
              </SelectField>
              <Button variant="primary" onPress={handleAdd}>
                Add
                <IconShoppingBag />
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
