import { Hero } from "compositions";
import { Button, Form, Input, TextContentTitle } from "primitives";

export function WelcomeHero() {
  return (
    <Hero flexProps={{ gap: "1200" }}>
      <TextContentTitle
        align="center"
        title="Welcome Home"
        subtitle="We're happy to have you."
      />
      <Form singleLine onSubmit={(e) => e.preventDefault()}>
        <Input
          type="email"
          name="email"
          aria-label="Email address"
          placeholder="you@example.com"
        />
        <Button type="submit" variant="neutral">
          Get updates
        </Button>
      </Form>
    </Hero>
  );
}
