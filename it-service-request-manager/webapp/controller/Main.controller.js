sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/ui/model/json/JSONModel",
    "sap/m/MessageBox",
    "sap/m/MessageToast"
], function (Controller, JSONModel, MessageBox, MessageToast) {
    "use strict";


    return Controller.extend("training.fiori.itservicerequestmanager.controller.Main", {
        onInit() {
            // const oRequestsModel = new JSONModel({
            //     nextId: 5,
            //     requests: [
            //         {
            //             id: 1,
            //             title: "Laptop will not start",
            //             category: "Hardware",
            //             priority: "High",
            //             status: "Open"
            //         },
            //         {
            //             id: 2,
            //             title: "Cannot access email",
            //             category: "Account",
            //             priority: "Medium",
            //             status: "In Progress"
            //         },
            //         {
            //             id: 3,
            //             title: "Printer is out of paper",
            //             category: "Equipment",
            //             priority: "Low",
            //             status: "Resolved"
            //         },
            //         {
            //             id: 4,
            //             title: "Wi-Fi disconnects frequently",
            //             category: "Network",
            //             priority: "Medium",
            //             status: "Open"
            //         }
            //     ]
            // });

            const oRequestsModel = new JSONModel({
                nextid: 0,
                requests: []
            });
            oRequestsModel.loadData("/model/itrequests.json")
            console.log(oRequestsModel)
            const oUiModel = new JSONModel({
                requestsCount: 0,
                notice: "Loading suppliers…",
                formHeading: "New request",
                editingRequestId: "",
                draft: this._emptyDraft()
            });

            this.getView().setModel(oRequestsModel);
            console.log(oRequestsModel)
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
                    // this.getView().getModel("ui").setProperty("/notice", "Product deleted in memory.");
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
            // this.getView().getModel("ui").setProperty("/productCount", aPrepared.length);
            // this.getView().getModel("ui").setProperty(
            //     "/reorderCount",
            //     aPrepared.filter(function (oRequest) {
            //         return oRequest.reorderState === "Warning";
            //     }).length
            // );
        },
    });
});