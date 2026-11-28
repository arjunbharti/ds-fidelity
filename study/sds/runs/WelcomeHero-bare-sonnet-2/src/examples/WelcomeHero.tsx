import { Hero } from "compositions";
import { Button, Form, Input, TextContentTitle } from "primitives";
import { TextField } from "react-aria-components";

export function WelcomeHero() {
  return (
    <Hero>
      <TextContentTitle
        align="center"
        title="Welcome Home"
        subtitle="We're happy to have you."
      />
      <Form singleLine onSubmit={(e) => e.preventDefault()}>
        <TextField aria-label="Email address" type="email" name="email">
          <Input placeholder="you@example.com" />
        </TextField>
        <Button type="button" variant="neutral">
          Get updates
        </Button>
      </Form>
    </Hero>
  );
}
