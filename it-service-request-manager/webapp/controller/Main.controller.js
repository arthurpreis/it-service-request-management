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
                draft: this._emptyDraft(),
                selectionKey: this._selectionKey()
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

        _selectionKey: function () {
            return {
                LOW: "Low",
                MEDIUM: "Medium",
                HIGH: "High",
                OPEN: "Open",
                RESOLVED: "Resolved",
                INPROGRESS: "In Progress",
                HARDWARE: "Hardware",
                ACCOUNT: "Account",
                EQUIPMENT: "Equipment",
                NETWORK: "Network"
            }
        },

        formatSelectionValue: function (sValue) {
            return this._selectionKey()[sValue] || sValue;
        },

        _selectionValueToKey: function (sValue) {
            const oSelectionKey = this._selectionKey();
            const sValueText = String(sValue || "").trim();
            const sValueLowerCase = sValueText.toLowerCase();
            const sKey = Object.keys(oSelectionKey).find(function (sSelectionKey) {
                return sSelectionKey.toLowerCase() === sValueLowerCase ||
                    oSelectionKey[sSelectionKey].toLowerCase() === sValueLowerCase;
            });

            return sKey || sValueText.toUpperCase().replace(/\s+/g, "");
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
                return {...oRequest};
            });
            this.getView().getModel().setProperty("/requests", aPrepared);
            this.getView().getModel("ui").setProperty("/requestsCount", aPrepared.length);
            console.log(aPrepared)
          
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
            console.log(oRequest.category)
            console.log(oRequest.priority)
            console.log(oRequest.status)
            oUiModel.setProperty("/draft", {
                id: oRequest.id,
                title: oRequest.title,
                category: this._selectionValueToKey(oRequest.category),
                priority: this._selectionValueToKey(oRequest.priority),
                status: this._selectionValueToKey(oRequest.status)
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
            
            const sId = String(oDraft.id || "").trim().toUpperCase();
            const sTitle = String(oDraft.title || "").trim();
            const sCategory = oDraft.category;
            const sPriority = oDraft.priority;
            const sStatus = oDraft.status;      

            const oSaved = {
                id: sId,
                title: sTitle,
                category: sCategory,
                priority: sPriority,
                status: sStatus
            };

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
