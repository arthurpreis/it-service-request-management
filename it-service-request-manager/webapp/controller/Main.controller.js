sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/ui/model/json/JSONModel",
    "sap/m/MessageBox",
    "sap/m/MessageToast"
], function (Controller, JSONModel, MessageBox, MessageToast) {
    "use strict";


    return Controller.extend("training.fiori.itservicerequestmanager.controller.Main", {
        onInit() {
            const oRequestsModel = new JSONModel({
                nextid: 0,
                requests: []
            });
            oRequestsModel.loadData("/model/itrequests.json")
            
            const oUiModel = new JSONModel({
                requestsCount: 0,
                notice: "Loading suppliers…",
                formHeading: "New request",
                editingRequestId: "",
                draft: this._emptyDraft()
            });
            this.getView().setModel(oRequestsModel);
            this.getView().setModel(oUiModel, "ui")
            
            console.log(oRequestsModel.getProperty("/requests")) 
            // TODO: Figure out why requests passes an empty array on init
            this._applyRequests(oRequestsModel.getProperty("/requests"));
            
            
        },

        _emptyDraft: function () {
            return {
                id: "", title: "", category: "HARDWARE",
                priority: "LOW", status: "OPEN"
            };
        },

        onDeleteRequest: function (oEvent) {
            const oContext = oEvent.getSource().getBindingContext();
            if (!oContext) {
                return;
            }
            const oRequest = oContext.getObject();
            MessageBox.confirm("Delete '" + oRequest.title + "' (" + oRequest.id + ")?", {
                title: "Confirm deletion",
                onClose: (sAction) => {
                    if (sAction !== MessageBox.Action.OK) {
                        return;
                    }
                    const oRequestsModel = this.getView().getModel();
                    const aCurrent = oRequestsModel.getProperty("/requests") || [];
                    this._applyRequests(aCurrent.filter(function (oItem) {
                        return oItem.id !== oRequest.id;
                    }));
                    if (this.getView().getModel("ui").getProperty("/editingRequestId") === oRequest.id) {
                        this.onNewRequest();
                    }
                    this.getView().getModel("ui").setProperty("/notice", "Request deleted in memory.");
                    MessageToast.show("Supplier deleted");
                }
            });
        },

        _applyRequests: function (aRequests) {
            const aPrepared = aRequests.map(function (oRequest) {
                // const bReorder = oRequest.stock <= oRequest.reorderPoint;
                return {
                    ...oRequest
                    // ,
                    // reorderText: bReorder ? "Reorder" : "Available",
                    // reorderState: bReorder ? "Warning" : "Success"
                };
            });
            this.getView().getModel().setProperty("/requests", aPrepared);
            this.getView().getModel("ui").setProperty("/requestsCount", aPrepared.length);
            console.log(aPrepared)
            // this.getView().getModel("ui").setProperty(
            //     "/reorderCount",
            //     aPrepared.filter(function (oRequest) {
            //         return oRequest.reorderState === "Warning";
            //     }).length
            // );
        },

        onSelectRequest: function (oEvent) {
            const oContext = oEvent.getSource().getBindingContext();
            
            if (!oContext) {
                return;
            }
            const oRequest = oContext.getObject();
            const oUiModel = this.getView().getModel("ui");
            oUiModel.setProperty("/editingRequestId", oRequest.id);
            oUiModel.setProperty("/formHeading", "Edit " + oRequest.id);
            // Copy fields into separate draft state; do not edit the selected object directly.
            //  "id": 2,
            // "title": "Cannot access email",
            // "category": "Account",
            // "priority": "Medium",
            // "status": "In Progress"
            console.log(oRequest.category)
            console.log(oRequest.priority)
            console.log(oRequest.status)
            oUiModel.setProperty("/draft", {
                id: oRequest.id,
                title: oRequest.title,
                category: oRequest.category.toUpperCase(),
                // category: "NETWORK",
                priority: oRequest.priority.toUpperCase(),
                // priority: "HIGH",
                status: oRequest.status.toUpperCase().replace(" ","")
                // status: "INPROGRESS"
            });
            this.byId("requestIdInput").setEditable(false);
            this._clearErrors();
        },

        _clearErrors: function () {
            ["requestIdInput", "titleInput", "categorySelect",
                "prioritySelect","statusSelect"]
                .forEach(function (sId) {
                    const oField = this.byId(sId);
                    oField.setValueState("None");
                    oField.setValueStateText("");
                }, this);
        },

        onNewRequest: function () {
            const oUiModel = this.getView().getModel("ui");
            oUiModel.setProperty("/editingRequestId", "");
            oUiModel.setProperty("/formHeading", "New request");
            oUiModel.setProperty("/draft", this._emptyDraft());
            this.byId("requestIdInput").setEditable(true);
            this._clearErrors();
        },

        onSaveRequest: function () {
            this._clearErrors();
            const oUiModel = this.getView().getModel("ui");
            const oDraft = oUiModel.getProperty("/draft");
            const sEditingRequestId = oUiModel.getProperty("/editingRequestId");
            const aRequests = this.getView().getModel().getProperty("/requests") || [];
            //  "id": 2,
            // "title": "Cannot access email",
            // "category": "Account",
            // "priority": "Medium",
            // "status": "In Progress"
            const sId = String(oDraft.id || "").trim().toUpperCase();
            const sTitle = String(oDraft.title || "").trim();
            const sCategory = oDraft.category;
            const sPriority = oDraft.priority;
            const sStatus = oDraft.status;

            // id: "", title: "", category: "HARDWARE",
            //     priority: "LOW", status: "OPEN"

            // let sFirstError = "";

            // const fnError = function (sId, sMessage) {
            //     const oField = this.byId(sId);
            //     console.log("AAAAAAAAAAAAA")
            //     oField.setValueState("Error");
            //     oField.setValueStateText(sMessage);
            //     if (!sFirstError) {
            //         sFirstError = sId;
            //     }
            // }.bind(this);

            // if (!/^[A-Z0-9-]{3,12}$/.test(sSupplierId)) {
            //     fnError("supplierIdInput", "Use 3–12 uppercase letters, digits or hyphens.");
            // } else if (!sEditingRequestId && aRequests.some(function (oRequest) {
            //     return oRequest.supplierId === sSupplierId;
            // })) {
            //     fnError("supplierIdInput", "This suppplier ID already exists.");
            // }
            // if (sName.length < 3 || sName.length > 80) {
            //     fnError("companyNameInput", "Enter a name between 3 and 80 characters.");
            // }
            // if (!/^\d+$/.test(sLeadTimeDays) ||
            //         Number(sLeadTimeDays) < 0 ) {
            //     fnError("leadTimeInput", "Enter a lead time above 0.");
            // }
            // if (!/^\d+$/.test(sQualityScore) ||
            //         Number(sQualityScore) < 1 || Number(sQualityScore) > 5) {
            //     fnError("qualityScoreInput", "Enter a price above 1 and at most 5.");
            // }
            // if (sFirstError) {
            //     this.byId(sFirstError).focus();
            //     MessageToast.show("Correct the highlighted fields.");
            //     return;
            // }

            const oSaved = {
                id: sId,
                title: sTitle,
                category: sCategory,
                priority: sPriority,
                status: sStatus
            };

            // if (sEditingRequestId && !aRequests.some(function (oRequest) {
            //     return oRequest.sku === sEditingRequestId;
            // })) {
            //     MessageBox.error("The Request being edited no longer exists.");
            //     return;
            // }
            const aUpdated = sEditingRequestId
                ? aRequests.map(function (oRequest) {
                    return oRequest.id === sEditingRequestId ? oSaved : oRequest;
                })
                : aRequests.concat(oSaved);

            this._applyRequests(aUpdated);
            this.onNewRequest();
            oUiModel.setProperty("/notice", sEditingRequestId ? "Request updated in memory." : "Request added in memory.");
            MessageToast.show(sEditingRequestId ? "Request updated" : "Request added");
        },

    });
});