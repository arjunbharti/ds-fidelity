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
  const [interval, setBillingInterval] = useState<"month" | "year">("month");
  const { monthlyPlans, annualPlans, currentPlan, isLoading, setCurrentPlan } =
    usePricing();
  const plans = interval === "month" ? monthlyPlans : annualPlans;
  const sectionPadding = isMobile ? "600" : "1600";
  const flexGap = isMobile ? "600" : "1200";

  return (
    <Section padding={sectionPadding} variant="stroke">
      <Flex
        container
        direction="column"
        alignSecondary="center"
        gap={flexGap}
      >
        <Navigation direction="row" aria-label="Billing interval">
          <NavigationPill
            isSelected={interval === "month"}
            onPress={() => setBillingInterval("month")}
          >
            Monthly
          </NavigationPill>
          <NavigationPill
            isSelected={interval === "year"}
            onPress={() => setBillingInterval("year")}
          >
            Yearly
          </NavigationPill>
        </Navigation>
        <Flex
          direction={isMobile ? "column" : "row"}
          alignSecondary={isMobile ? "stretch" : "start"}
          gap={flexGap}
          type="third"
        >
          {isLoading
            ? [0, 1, 2].map((i) => (
                <PricingCardSkeleton key={i} size="large" />
              ))
            : plans.map((plan, index) => (
                <PricingCard
                  key={plan.id}
                  {...pricingPlanToPricingCardProps(
                    plan,
                    index,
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
