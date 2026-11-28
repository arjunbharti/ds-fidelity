import { IconShoppingBag } from "icons";
import {
  Accordion,
  AccordionItem,
  Button,
  Image,
  SelectField,
  SelectItem,
  Tag,
} from "primitives";

const COLORS = ["Black", "Gray", "Blue", "Red", "White"];
const QUANTITIES = [1, 2, 3, 4, 5];
const DETAILS = [
  "Adjustable height and tilt",
  "Breathable mesh backrest",
  "360° swivel base",
  "Weight capacity: 250 lbs",
  "Easy assembly required",
];

export function ProductDetails() {
  const handleAdd = () => {};
  return (
    <section
      style={{
        display: "flex",
        flexWrap: "wrap",
        gap: 48,
        padding: "64px 40px",
        boxSizing: "border-box",
        maxWidth: 1280,
        margin: "0 auto",
      }}
    >
      <div style={{ flex: "1 1 320px", minWidth: 0 }}>
        <Image
          alt="Black ergonomic office chair"
          src="https://picsum.photos/seed/Modern%20office/1200/900"
          aspectRatio="4-3"
          size="fill"
        />
      </div>
      <div
        style={{
          flex: "1 1 320px",
          minWidth: 0,
          display: "flex",
          flexDirection: "column",
          gap: 16,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <h2 style={{ margin: 0, fontSize: 24, fontWeight: 700 }}>
            Ergonomic Office Chair
          </h2>
          <Tag scheme="positive">30% Off</Tag>
        </div>
        <div
          style={{
            display: "flex",
            alignItems: "flex-start",
            fontWeight: 700,
            lineHeight: 1,
          }}
        >
          <span style={{ fontSize: 32, marginTop: 4 }}>$</span>
          <span style={{ fontSize: 56 }}>129.99</span>
        </div>
        <p style={{ margin: 0, lineHeight: 1.6 }}>
          Experience all-day comfort with our Ergonomic Office Chair, featuring
          adjustable lumbar support, breathable mesh back, and smooth-rolling
          casters. Perfect for home or office use.
        </p>
        <div style={{ display: "flex", alignItems: "flex-end", gap: 8 }}>
          <SelectField
            label="Color"
            placeholder="Select color..."
            style={{ flex: 1, minWidth: 0 }}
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
            style={{ flex: 1, minWidth: 0 }}
          >
            {QUANTITIES.map((q) => (
              <SelectItem key={q} id={String(q)}>
                {String(q)}
              </SelectItem>
            ))}
          </SelectField>
          <Button variant="neutral" onPress={handleAdd}>
            Add
            <IconShoppingBag aria-hidden="true" />
          </Button>
        </div>
        <Accordion>
          <AccordionItem title="Product Details">
            <ul style={{ margin: 0, paddingLeft: 20 }}>
              {DETAILS.map((d) => (
                <li key={d}>{d}</li>
              ))}
            </ul>
          </AccordionItem>
        </Accordion>
      </div>
    </section>
  );
}
