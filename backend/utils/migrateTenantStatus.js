const Tenant = require("../model/tenant");
// Add active status to legacy records before replacing the old all-tenancies unique index.
// Create the narrower constraint first so a failure never leaves accounts unconstrained.
module.exports = async function migrateTenantStatus() {
  await Tenant.updateMany({status:{$exists:false}},{$set:{status:"active"}});
  await Tenant.collection.createIndex({tenantUserId:1},{name:"tenant_user_active",unique:true,
    partialFilterExpression:{tenantUserId:{$type:"objectId"},status:"active"}});
  const indexes = await Tenant.collection.indexes();
  for (const index of indexes) {
    if (index.name !== "tenant_user_active" && index.unique && Object.keys(index.key).length === 1
      && index.key.tenantUserId === 1 && !index.partialFilterExpression?.status) {
      await Tenant.collection.dropIndex(index.name);
    }
  }
};
