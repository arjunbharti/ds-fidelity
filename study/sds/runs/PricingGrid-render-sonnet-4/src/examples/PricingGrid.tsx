import {
  PricingCard,
  PricingCardSkeleton,
  pricingPlanToPricingCardProps,
} from "compositions";
import { usePricing } from "data";
import { useMediaQuery } from "hooks";
import { Flex, FlexItem, Section } from "layout";
import { Navigation, NavigationPill } from "primitives";
import { useEffect, useState } from "react";

export function PricingGrid() {
  const { isMobile } = useMediaQuery();
  const { monthlyPlans, annualPlans, currentPlan, setCurrentPlan, isLoading } =
    usePricing();
  const [interval, setInterval] = useState<"month" | "year">("month");

  // Default the current plan to the first (entry) plan once loaded.
  useEffect(() => {
    if (!currentPlan && monthlyPlans.length > 0) {
      setCurrentPlan(monthlyPlans[0]);
    }
  }, [currentPlan, monthlyPlans, setCurrentPlan]);

  const plans = interval === "month" ? monthlyPlans : annualPlans;

  return (
    <Section padding={isMobile ? "600" : "1600"} variant="stroke">
      <Flex
        direction="column"
        container
        gap={isMobile ? "600" : "1200"}
        alignSecondary="center"
      >
        <Navigation direction="row">
          <NavigationPill
            isSelected={interval === "month"}
            onPress={() => setInterval("month")}
          >
            Monthly
          </NavigationPill>
          <NavigationPill
            isSelected={interval === "year"}
            onPress={() => setInterval("year")}
          >
            Yearly
          </NavigationPill>
        </Navigation>
        <Flex
          container
          direction={isMobile ? "column" : "row"}
          gap="1200"
          type="third"
          alignSecondary="start"
        >
          {isLoading ? (
            <>
              {[0, 1, 2].map((i) => (
                <FlexItem key={i} size="minor">
                  <PricingCardSkeleton size="large" />
                </FlexItem>
              ))}
            </>
          ) : (
            plans.map((plan, index) => (
              <FlexItem key={plan.id} size="minor">
                <PricingCard
                  {...pricingPlanToPricingCardProps(
                    plan,
                    index,
                    currentPlan,
                    setCurrentPlan,
                  )}
                />
              </FlexItem>
            ))
          )}
        </Flex>
      </Flex>
    </Section>
  );
}
