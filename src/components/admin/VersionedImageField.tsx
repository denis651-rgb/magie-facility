"use client";

import { UploadField, useAuth, useDocumentDrawer, useField, useListDrawer, WatchCondition } from "@payloadcms/ui";
import type { CollectionSlug, UploadFieldClientComponent, UploadFieldClientProps } from "payload";
import "./versioned-image-field.css";

const mediaCollections: CollectionSlug[] = ["media"];

function ImageField(props: UploadFieldClientProps) {
  const { value, setValue, disabled, path, filterOptions } = useField<number | string | { id?: number | string } | null>({
    potentiallyStalePath: props.path,
  });
  const id = value && typeof value === "object" ? value.id : value;
  const hasImage = typeof id === "number" || (typeof id === "string" && id.length > 0);
  const readOnly = Boolean(props.readOnly || disabled);
  const { permissions } = useAuth();
  const canCreate = props.field.admin?.allowCreate !== false && Boolean(permissions?.collections?.media?.create);
  const [Library, , library] = useListDrawer({ collectionSlugs: mediaCollections, selectedCollection: "media", filterOptions });
  const [CreateImage, , createImage] = useDocumentDrawer({ collectionSlug: "media" });

  return (
    <div className="magie-versioned-image">
      <UploadField {...props} path={path} readOnly={readOnly || hasImage} />
      {hasImage && !readOnly && (
        <>
          <div className="magie-versioned-image__actions">
            {canCreate && <button type="button" onClick={createImage.openDrawer}>Subir nueva imagen</button>}
            <button type="button" onClick={library.openDrawer}>Elegir otra imagen</button>
            {!props.field.required && <button type="button" className="magie-versioned-image__remove" onClick={() => setValue(null)}>Quitar imagen</button>}
          </div>
          <p className="magie-versioned-image__note">Al publicar, las versiones anteriores conservan la imagen que tenían asignada.</p>
          <Library allowCreate={false} onSelect={({ doc }) => {
            if (typeof doc.id === "number" || typeof doc.id === "string") setValue(doc.id);
            library.closeDrawer();
          }} />
          {canCreate && <CreateImage redirectAfterCreate={false} initialData={{ keepInLibrary: false }} onSave={({ doc, operation }) => {
            if (operation === "create") {
              setValue(doc.id);
              createImage.closeDrawer();
            }
          }} />}
        </>
      )}
    </div>
  );
}

// An existing media record remains read-only within the reference field. Replacing it
// means selecting or creating a media record and updating the enclosing form's reference.
export const VersionedImageField: UploadFieldClientComponent = (props) => (
  <WatchCondition path={props.path}><ImageField {...props} /></WatchCondition>
);
