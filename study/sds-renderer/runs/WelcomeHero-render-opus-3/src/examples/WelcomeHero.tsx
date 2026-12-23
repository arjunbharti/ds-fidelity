import { Hero } from "compositions";
import { Button, Form, InputField, TextContentTitle } from "primitives";

export function WelcomeHero() {
  return (
    <Hero flexProps={{ gap: "1200" }}>
      <TextContentTitle
        align="center"
        title="Welcome Home"
        subtitle="We're happy to have you."
      />
      <Form singleLine onSubmit={(event) => event.preventDefault()}>
        <InputField
          aria-label="Email address"
          type="email"
          name="email"
          placeholder="you@example.com"
        />
        <Button type="submit" variant="neutral">
          Get updates
        </Button>
      </Form>
    </Hero>
  );
}
