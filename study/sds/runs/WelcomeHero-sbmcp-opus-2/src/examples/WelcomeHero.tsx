import { Flex, Section } from "layout";
import { Button, Form, InputField, TextContentTitle } from "primitives";

export function WelcomeHero() {
  return (
    <Section padding="1600">
      <Flex container direction="column" alignSecondary="center" gap="1200">
        <TextContentTitle
          align="center"
          title="Welcome Home"
          subtitle="We're happy to have you."
        />
        <Form singleLine onSubmit={(e) => e.preventDefault()}>
          <InputField
            aria-label="Email address"
            type="email"
            name="email"
            placeholder="you@example.com"
          />
          <Button variant="neutral" type="submit">
            Get updates
          </Button>
        </Form>
      </Flex>
    </Section>
  );
}
