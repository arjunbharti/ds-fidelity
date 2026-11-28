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
  const { isMobile } = useMediaQuery();
  const [color, setColor] = useState<string | null>(null);
  const [quantity, setQuantity] = useState<string | null>(null);

  const handleAdd = () => {
    // No-op for now: add the selected color/quantity to the cart.
  };

  return (
    <Section padding={isMobile ? "600" : "1600"} variant="stroke">
      <Flex
        container
        direction={isMobile ? "column" : "row"}
        gap="1200"
        type="half"
      >
        <FlexItem size="half">
          <Image
            src="https://picsum.photos/seed/Modern%20office/1200/900"
            alt="Black ergonomic office chair"
            aspectRatio="4-3"
            size="large"
          />
        </FlexItem>
        <FlexItem size="half">
          <Flex direction="column" gap="400" alignSecondary="stretch">
            <Flex gap="200" alignSecondary="center">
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
            <Flex gap="200" alignSecondary="end">
              <FlexItem size="fill">
                <SelectField
                  label="Color"
                  placeholder="Select color..."
                  selectedKey={color}
                  onSelectionChange={(key) =>
                    setColor(key === null ? null : String(key))
                  }
                >
                  {colors.map((c) => (
                    <SelectItem key={c} id={c}>
                      {c}
                    </SelectItem>
                  ))}
                </SelectField>
              </FlexItem>
              <FlexItem size="fill">
                <SelectField
                  label="Quantity"
                  placeholder="Select quantity..."
                  selectedKey={quantity}
                  onSelectionChange={(key) =>
                    setQuantity(key === null ? null : String(key))
                  }
                >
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
