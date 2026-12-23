import { Hero } from "compositions";
import { Button, Form, InputField, TextContentTitle } from "primitives";

export function WelcomeHero() {
  return (
    <Hero>
      <TextContentTitle
        align="center"
        title="Welcome Home"
        subtitle="We're happy to have you."
      />
      <Form singleLine onSubmit={(e) => e.preventDefault()}>
        <InputField
          aria-label="Email address"
          name="email"
          type="email"
          placeholder="you@example.com"
        />
        <Button type="button" variant="neutral" onPress={() => {}}>
          Get updates
        </Button>
      </Form>
    </Hero>
  );
}
