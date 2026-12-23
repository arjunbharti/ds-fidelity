import {
  PricingCard,
  PricingCardSkeleton,
  pricingPlanToPricingCardProps,
} from "compositions";
import { usePricing } from "data";
import { useMediaQuery } from "hooks";
import { Flex, Section } from "layout";
import { Navigation, NavigationPill } from "primitives";
import { useState } from "react";

export function PricingGrid() {
  const { isMobile } = useMediaQuery();
  const [interval, setInterval] = useState<"month" | "year">("month");
  const { monthlyPlans, annualPlans, currentPlan, setCurrentPlan, isLoading } =
    usePricing();
  const plans = interval === "month" ? monthlyPlans : annualPlans;

  return (
    <Section padding={isMobile ? "600" : "1600"}>
      <Flex
        direction="column"
        container
        gap={isMobile ? "600" : "1200"}
        alignPrimary="center"
      >
        <Navigation direction="row">
          <NavigationPill
            isSelected={interval === "month"}
            onClick={() => setInterval("month")}
          >
            Monthly
          </NavigationPill>
          <NavigationPill
            isSelected={interval === "year"}
            onClick={() => setInterval("year")}
          >
            Yearly
          </NavigationPill>
        </Navigation>
        <Flex direction={isMobile ? "column" : "row"} gap="1200" type="third">
          {isLoading
            ? [0, 1, 2].map((i) => <PricingCardSkeleton key={i} size="large" />)
            : plans.map((plan, i) => (
                <PricingCard
                  key={plan.id}
                  {...pricingPlanToPricingCardProps(
                    plan,
                    i,
                    currentPlan,
                    setCurrentPlan,
                  )}
                />
              ))}
        </Flex>
      </Flex>
    </Section>
  );
}
