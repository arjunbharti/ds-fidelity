import { Hero } from "compositions";
import { Flex } from "layout";
import { Button, InputField, TextContentTitle } from "primitives";

export function WelcomeHero() {
  return (
    <Hero flexProps={{ gap: "1200" }}>
      <TextContentTitle
        align="center"
        title="Welcome Home"
        subtitle="We're happy to have you."
      />
      <form
        aria-label="Get updates"
        onSubmit={(event) => event.preventDefault()}
      >
        <Flex direction="row" gap="300" alignSecondary="center">
          <InputField
            aria-label="Email address"
            name="email"
            type="email"
            placeholder="you@example.com"
          />
          <Button type="submit" variant="neutral" size="medium">
            Get updates
          </Button>
        </Flex>
      </form>
    </Hero>
  );
}
