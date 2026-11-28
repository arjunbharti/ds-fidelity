import { Hero } from "compositions";
import {
  Button,
  Form,
  InputField,
  TextSubtitle,
  TextTitleHero,
} from "primitives";

export function WelcomeHero() {
  return (
    <Hero>
      <div style={{ textAlign: "center" }}>
        <TextTitleHero>Welcome Home</TextTitleHero>
        <TextSubtitle>We're happy to have you.</TextSubtitle>
      </div>
      <Form singleLine onSubmit={(e) => e.preventDefault()}>
        <InputField
          aria-label="Email address"
          type="email"
          placeholder="you@example.com"
        />
        <Button type="button" variant="neutral">
          Get updates
        </Button>
      </Form>
    </Hero>
  );
}
