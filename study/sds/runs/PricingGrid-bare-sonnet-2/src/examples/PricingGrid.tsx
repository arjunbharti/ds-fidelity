import {
  PricingCard,
  PricingCardSkeleton,
  pricingPlanToPricingCardProps,
} from "compositions";
import { usePricing } from "data";
import { useMediaQuery } from "hooks";
import { Flex, FlexItem, Section } from "layout";
import { TagToggle, TagToggleGroup, TagToggleList } from "primitives";
import { useState } from "react";

type Interval = "month" | "year";

export function PricingGrid() {
  const { isMobile } = useMediaQuery();
  const { monthlyPlans, annualPlans, currentPlan, isLoading, setCurrentPlan } =
    usePricing();
  const [interval, setInterval] = useState<Interval>("month");
  const plans = interval === "month" ? monthlyPlans : annualPlans;
  const flexGap = isMobile ? "600" : "1200";
  const sectionPadding = isMobile ? "600" : "1600";

  return (
    <Section padding={sectionPadding} variant="stroke">
      <Flex container direction="column" alignSecondary="stretch" gap={flexGap}>
        <Flex alignPrimary="center">
          <TagToggleGroup
            aria-label="Billing interval"
            selectionMode="single"
            disallowEmptySelection
            selectedKeys={[interval]}
            onSelectionChange={(keys) => {
              const [key] = Array.from(keys);
              if (key === "month" || key === "year") setInterval(key);
            }}
          >
            <TagToggleList>
              <TagToggle id="month">Monthly</TagToggle>
              <TagToggle id="year">Yearly</TagToggle>
            </TagToggleList>
          </TagToggleGroup>
        </Flex>
        <Flex type="third" wrap gap="600" alignSecondary="start">
          {isLoading ? (
            <>
              <PricingCardSkeleton size="large" />
              <PricingCardSkeleton size="large" />
              <PricingCardSkeleton size="large" />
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
