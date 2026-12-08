"use client";

import { FieldPathContext, UploadField, useFormFields } from "@payloadcms/ui";
import type {
  UIFieldClientComponent,
  UploadFieldClientComponent,
} from "payload";

// El dato sigue siendo pages.heroImage: solo cambia su ubicación en el formulario.
export const BannerImageField: UIFieldClientComponent = ({ readOnly }) => {
  return (
    <FieldPathContext value="heroImage"><UploadField
      path="heroImage"
      schemaPath="pages.heroImage"
      readOnly={readOnly}
      field={{
        name: "heroImage",
        type: "upload",
        relationTo: "media",
        label: "Fotografía del banner",
        admin: {
          sortOptions: "-updatedAt",
          description:
            "Esta imagen se muestra únicamente en el banner de presentación. Si la quitas, se muestra el espacio Imagen pendiente.",
        },
      }}
    /></FieldPathContext>
  );
};

export const PageHeroImageField: UploadFieldClientComponent = (props) => {
  const design = useFormFields(([fields]) => fields.pageDesign?.value);
  return design === "why-choose-us" ? null : <UploadField {...props} />;
};
