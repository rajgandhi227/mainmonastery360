import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { secureMapplsConfig } from "@/config/secure-mappls";
import { AlertCircle, CheckCircle, Key } from "lucide-react";

interface MapplsAuthDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onAuthSuccess: () => void;
}

const MapplsAuthDialog = ({ open, onOpenChange, onAuthSuccess }: MapplsAuthDialogProps) => {
  const [authToken, setAuthToken] = useState("");
  const [mapId, setMapId] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError("");

    try {
      // Update credentials
      secureMapplsConfig.updateCredentials({
        authToken: authToken.trim(),
        mapId: mapId.trim() || undefined
      });

      // Validate the updated credentials
      if (secureMapplsConfig.validateCredentials()) {
        onAuthSuccess();
        onOpenChange(false);
        setAuthToken("");
        setMapId("");
      } else {
        setError("Invalid credentials. Please check your auth token.");
      }
    } catch (err) {
      setError("Failed to update credentials. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Key className="h-5 w-5" />
            Mappls Key Config
          </DialogTitle>
          <DialogDescription>
            Static API key is pre-configured. No auth token is required.
          </DialogDescription>
        </DialogHeader>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="authToken">Authentication Token</Label>
            <Input
              id="authToken"
              type="password"
              placeholder="(Not required for static key)"
              value={authToken}
              onChange={(e) => setAuthToken(e.target.value)}
              required={false}
              className="dark:bg-gray-700 dark:border-gray-600"
            />
            <p className="text-xs text-muted-foreground">
              Using static key. Leave empty.
            </p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="mapId">Map ID (Optional)</Label>
            <Input
              id="mapId"
              type="text"
              placeholder="Enter your custom map ID (optional)"
              value={mapId}
              onChange={(e) => setMapId(e.target.value)}
              className="dark:bg-gray-700 dark:border-gray-600"
            />
            <p className="text-xs text-muted-foreground">
              Leave empty to use default map
            </p>
          </div>

          {error && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          <div className="flex gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              className="flex-1 dark:border-gray-600 dark:hover:bg-gray-700"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={isLoading}
              className="flex-1"
            >
              {isLoading ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                  Authenticating...
                </>
              ) : (
                <>
                  <CheckCircle className="h-4 w-4 mr-2" />
                  Authenticate
                </>
              )}
            </Button>
          </div>
        </form>

        <div className="bg-blue-50 p-3 rounded-lg dark:bg-blue-900/20">
          <p className="text-sm text-blue-800 dark:text-blue-200">
            <strong>API Key:</strong> tipncloeapqnzllkrorsuyebcgtzgrkxzgra
          </p>
          <p className="text-xs text-blue-700 dark:text-blue-300 mt-1">
            Your static API key is already configured and ready to use.
          </p>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default MapplsAuthDialog;
