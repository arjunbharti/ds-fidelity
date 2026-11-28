import { Hero } from "compositions";
import { Flex } from "layout";
import { Button, Form, InputField, TextContentTitle } from "primitives";

export function WelcomeHero() {
  return (
    <Hero
      flexProps={{
        container: true,
        alignPrimary: "center",
        alignSecondary: "center",
        direction: "column",
        gap: "1200",
      }}
    >
      <TextContentTitle
        align="center"
        title="Welcome Home"
        subtitle="We're happy to have you."
      />
      <Form onSubmit={(e) => e.preventDefault()}>
        <Flex direction="row" gap="300" alignSecondary="center">
          <InputField
            aria-label="Email address"
            type="email"
            name="email"
            placeholder="you@example.com"
          />
          <Button variant="neutral" type="submit">
            Get updates
          </Button>
        </Flex>
      </Form>
    </Hero>
  );
}
