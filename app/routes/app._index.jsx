import { useState } from "react";
import { useSubmit, useActionData, useNavigation } from "react-router"; // Fix applied here
import { 
  Page, 
  Layout, 
  Card, 
  TextField, 
  BlockStack, 
  RadioButton, 
  Text, 
  Button, 
  InlineStack, 
  Banner 
} from "@shopify/polaris";
import { authenticate } from "../shopify.server";

export const action = async ({ request }) => {
  const { admin } = await authenticate.admin(request);
  const formData = await request.formData();
  const configuration = formData.get("configuration");

  const response = await admin.graphql(
    `#graphql
    mutation createDiscount($discount: DiscountAutomaticAppInput!) {
      discountAutomaticAppCreate(automaticAppDiscount: $discount) {
        automaticAppDiscount {
          discountId
        }
        userErrors {
          field
          message
        }
      }
    }`,
    {
      variables: {
        discount: {
          title: "Volume Discount",
          functionId: "YOUR_FUNCTION_ID_HERE", // Ensure this is your actual ID
          startsAt: new Date().toISOString(),
          combinesWith: {
            orderDiscounts: true,
            productDiscounts: true,
            shippingDiscounts: true,
          },
          metafields: [
            {
              namespace: "$app:volume-discount",
              key: "function-configuration",
              type: "json",
              value: configuration,
            },
          ],
        },
      },
    },
  );

  return { ok: true };
};

// ... rest of your Index component remains the same

export default function Index() {
  const [tiers, setTiers] = useState([
    { minQty: "2", discount: "3" },
    { minQty: "3", discount: "6" },
  ]);
  const submit = useSubmit();
  const actionData = useActionData();
  const nav = useNavigation();

  const handleSave = () => {
    submit({ configuration: JSON.stringify({ tiers }) }, { method: "POST" });
  };

  return (
    <Page title="Volume Discount">
      <Layout>
        {actionData?.ok && (
          <Layout.Section>
            <Banner title="Discount Saved Successfully!" tone="success" />
          </Layout.Section>
        )}
        <Layout.Section>
          <BlockStack gap="500">
            <Card>
              <BlockStack gap="300">
                <Text variant="headingMd" as="h2">
                  Discount Tiers
                </Text>
                {tiers.map((tier, index) => (
                  <InlineStack key={index} gap="300">
                    <TextField
                      label="Min quantity"
                      value={tier.minQty}
                      type="number"
                      onChange={(val) => {
                        const newTiers = [...tiers];
                        newTiers[index].minQty = val;
                        setTiers(newTiers);
                      }}
                      autoComplete="off"
                    />
                    <TextField
                      label="Discount (%)"
                      value={tier.discount}
                      type="number"
                      onChange={(val) => {
                        const newTiers = [...tiers];
                        newTiers[index].discount = val;
                        setTiers(newTiers);
                      }}
                      autoComplete="off"
                    />
                  </InlineStack>
                ))}
                <Button
                  onClick={() =>
                    setTiers([...tiers, { minQty: "", discount: "" }])
                  }
                >
                  Add Tier
                </Button>
              </BlockStack>
            </Card>
            <PageActions
              primaryAction={{
                content: "Save Discount",
                loading: nav.state === "submitting",
                onAction: handleSave,
              }}
            />
          </BlockStack>
        </Layout.Section>
      </Layout>
    </Page>
  );
}

// Helper component for the Save button bar
function PageActions({ primaryAction }) {
  return (
    <div
      style={{
        marginTop: "20px",
        borderTop: "1px solid #dfe3e8",
        paddingTop: "20px",
      }}
    >
      <Button variant="primary" {...primaryAction} />
    </div>
  );
}
